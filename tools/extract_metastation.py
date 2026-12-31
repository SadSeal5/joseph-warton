"""MetaStation 1-to-1 extractor for joseph-warton's 2.5D WebGL2 engine.
Reads _maps/map_files/MetaStation/MetaStation.dmm and code/ + icons/ from PsychonautStationMy
(read-only, never modifies PsychonautStationMy).

Outputs:
  src/metastation/assets.js   - packed RGBA + emissive glow sprite atlas, UV map, space parallax
  src/metastation/mapdata.js  - exact 1-to-1 tile grid, wall/window/door/table/prop/decal/light/area data

Usage:
  python3 tools/extract_metastation.py [PsychonautStationMy_dir]
"""
import os, sys, re, io, json, base64, random
from collections import Counter, defaultdict
from PIL import Image, ImageChops, ImageEnhance

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dmi import dmi, DIRS
import ss13_dm

import argparse
_ap = argparse.ArgumentParser(add_help=False)
_ap.add_argument('ps_root', nargs='?', default=os.path.join(os.path.dirname(HERE), 'PsychonautStationMy'))
_ap.add_argument('--dmm', default='_maps/map_files/MetaStation/MetaStation.dmm')
_ap.add_argument('--out', default='src/metastation')
_ap.add_argument('--name', default='MetaStation')
_args, _ = _ap.parse_known_args()

PS_ROOT = _args.ps_root
CODE_ROOT = os.path.join(PS_ROOT, 'code')
DMM_REL = _args.dmm
DMM_PATH = os.path.join(PS_ROOT, DMM_REL)
OUT_DIR = os.path.join(HERE, _args.out)
MAP_NAME = _args.name
os.makedirs(OUT_DIR, exist_ok=True)

# ------------------------------------------------------------------ helpers
DIR_MAP = {1: 'n', 2: 's', 4: 'e', 8: 'w', 5: 'ne', 6: 'se', 9: 'nw', 10: 'sw'}
NAME_TO_DIR = {'north': 1, 'south': 2, 'east': 4, 'west': 8, 'northeast': 5, 'southeast': 6, 'northwest': 9, 'southwest': 10}
DM_COLOR_NAMES = {
    'red': '#ff0000', 'green': '#00ff00', 'blue': '#0000ff', 'yellow': '#ffff00',
    'cyan': '#00ffff', 'magenta': '#ff00ff', 'white': '#ffffff', 'black': '#000000',
    'orange': '#ffa500', 'purple': '#800080', 'pink': '#ffc0cb', 'grey': '#808080',
    'gray': '#808080', 'brown': '#a52a2a',
    'COLOR_RED': '#ff0000', 'COLOR_GREEN': '#00ff00', 'COLOR_BLUE': '#0000ff',
    'COLOR_YELLOW': '#ffff00', 'COLOR_CYAN': '#00ffff', 'COLOR_WHITE': '#ffffff',
    'COLOR_BLACK': '#000000', 'COLOR_ORANGE': '#ff8800', 'COLOR_PURPLE': '#9933cc',
    'COLOR_BLUE_LIGHT': '#8ec8ff', 'COLOR_VIBRANT_LIME': '#aaff22',
    'COLOR_RED_LIGHT': '#ff8a8a', 'COLOR_WARM_YELLOW': '#ffe0a0',
    'COLOR_GRAY': '#808080', 'COLOR_DARK_GRAY': '#404040',
    'LIGHT_COLOR_FLARE': '#ff8855', 'LIGHT_COLOR_HALOGEN': '#ffe8c0',
    'LIGHT_COLOR_FIRE': '#ff7733', 'LIGHT_COLOR_BLUE': '#7fbfff',
    'LIGHT_COLOR_ELECTRIC_CYAN': '#66eeff', 'LIGHT_COLOR_GREEN': '#66ff88',
    'LIGHT_COLOR_RED': '#ff4444', 'LIGHT_COLOR_ORANGE': '#ff9944',
    'LIGHT_COLOR_PURPLE': '#bb77ff', 'LIGHT_COLOR_YELLOW': '#ffee88',
    'LIGHT_COLOR_WHITE': '#fff7ea', 'LIGHT_COLOR_DIM_YELLOW': '#ffd68a',
    'LIGHT_COLOR_TUNGSTEN': '#ffd9a0', 'LIGHT_COLOR_INCANDESCENT': '#ffcf96',
    'LIGHT_COLOR_COLD_WHITE': '#d8e8ff', 'LIGHT_COLOR_DARK_BLUE': '#4a7aff',
    'LIGHT_COLOR_BLOOD_MAGIC': '#ff2233', 'LIGHT_COLOR_LAVALAND': '#ff7733',
    'LIGHT_COLOR_FAINT_CYAN': '#aaddff', 'LIGHT_COLOR_BABY_BLUE': '#99ccff',
    'LIGHT_COLOR_INTENSE_TEAL': '#44ffee',
    'LIGHT_COLOR_SLIME_LAMP': '#77ff88',
}

# Oyunun kendi renk adları elle yazılan karşılıkların önüne geçer (kablo, boru, yağ, kumaş renkleri)
DM_COLOR_NAMES.update(ss13_dm.color_defines(CODE_ROOT))
DM_COLOR_NAMES.update({k: DM_COLOR_NAMES.get(v, v) for k, v in ss13_dm.blood_colors(CODE_ROOT).items()})

def parse_str(v):
    if not v: return None
    v = v.strip()
    m = re.match(r'^MAP_SWITCH\(\s*"([^"]*)"', v)
    if m: return m.group(1)
    m = re.match(r'^MAP_SWITCH\(\s*\'([^\']*)\'', v)
    if m: return m.group(1)
    if (v.startswith('"') and v.endswith('"')) or (v.startswith("'") and v.endswith("'")):
        return v[1:-1]
    if v == 'null':
        return None
    return v

def parse_hex_color(v):
    if not v: return None
    s = parse_str(v)
    if not s: return None
    s = s.split(' //')[0].strip()
    m = re.match(r'^rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)', s)
    if m:
        return '#%02x%02x%02x' % tuple(min(255, int(g)) for g in m.groups())
    if s in DM_COLOR_NAMES:
        s = DM_COLOR_NAMES[s]
    if s.startswith('#'):
        h = s[1:]
        if len(h) == 3:
            h = ''.join(c * 2 for c in h)
        if len(h) >= 6 and re.fullmatch(r'[0-9a-fA-F]+', h[:6]):
            return '#' + h[:6].lower()
    if s.lower() in DM_COLOR_NAMES:
        return DM_COLOR_NAMES[s.lower()]
    return None

def hex_to_rgb(h):
    h = h.lstrip('#')
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))

def parse_num(v, default=0.0):
    if v is None: return default
    s = str(v).strip()
    try: return float(s)
    except: return default

def parse_int(v, default=None):
    if v is None: return default
    s = str(v).strip()
    if s.upper() in ('NORTH',): return 1
    if s.upper() in ('SOUTH',): return 2
    if s.upper() in ('EAST',): return 4
    if s.upper() in ('WEST',): return 8
    if s.upper() in ('NORTHEAST',): return 5
    if s.upper() in ('SOUTHEAST',): return 6
    if s.upper() in ('NORTHWEST',): return 9
    if s.upper() in ('SOUTHWEST',): return 10
    try: return int(float(s))
    except: return default

def tint_im(im, hexcol):
    if not hexcol or hexcol.lower() == '#ffffff':
        return im
    r = ImageChops.multiply(im.convert('RGB'), Image.new('RGB', im.size, hex_to_rgb(hexcol))).convert('RGBA')
    r.putalpha(im.getchannel('A'))
    return r

def apply_alpha(im, alpha):
    if alpha >= 254:
        return im
    o = im.copy()
    o.putalpha(o.getchannel('A').point(lambda a: int(a * alpha / 255)))
    return o

def mask_glow(im, k=220):
    return im.getchannel('A').point(lambda a: k if a > 50 else 0)

def stack_im(*ls):
    w = max(l.width for l in ls); h = max(l.height for l in ls)
    o = Image.new('RGBA', (w, h))
    for l in ls:
        o.alpha_composite(l, ((w - l.width) // 2, h - l.height))
    return o

def auto_glow_from_bright(im, min_sat=145, min_val=235, k=210):
    g = Image.new('L', im.size)
    gp = g.load(); p = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, gr, b, a = p[x, y]
            if a > 80 and (max(r, gr, b) - min(r, gr, b) > min_sat and max(r, gr, b) > 190) or (a > 80 and min(r, gr, b) > min_val):
                gp[x, y] = k
    return g

_dmi_cache = {}
def load_dmi(rel_path):
    if not rel_path:
        return None
    if rel_path in _dmi_cache:
        return _dmi_cache[rel_path]
    full = os.path.join(PS_ROOT, rel_path)
    if not os.path.exists(full):
        _dmi_cache[rel_path] = None
        return None
    try:
        obj = dmi(full)
    except Exception:
        obj = None
    _dmi_cache[rel_path] = obj
    return obj

def get_dmi_frame(rel_path, state, dir_num=2, frame=0):
    D = load_dmi(rel_path)
    if D is None:
        return None
    if state not in D.states:
        return None
    ds = DIR_MAP.get(dir_num, 's')
    return D.get(state, ds, frame)

# ------------------------------------------------------------------ DM parser
INTERESTING = {
    'icon', 'icon_state', 'base_icon_state', 'post_init_icon_state',
    'dir', 'color', 'alpha', 'layer', 'pixel_x', 'pixel_y', 'name',
    'density', 'opacity', 'invisibility',
    'light_color', 'light_range', 'light_power',
    'icon_screen', 'icon_keyboard', 'icon_door', 'icon_door_override',
    'overlays_file', 'base_state', 'light_mask', 'sheet_type',
    'smoothing_groups', 'tabletype', 'on', 'active', 'glass',
}

def strip_dm_comments(text):
    return re.sub(r'/\*.*?\*/', lambda m: '\n' * m.group(0).count('\n'), text, flags=re.S)

def parse_all_dm():
    props = {}
    dm_files = []
    for root, _, files in os.walk(CODE_ROOT):
        for fn in files:
            if fn.endswith('.dm'):
                dm_files.append(os.path.join(root, fn))
    dm_files.sort()

    for fp in dm_files:
        try:
            raw = open(fp, 'r', encoding='utf-8', errors='ignore').read()
        except Exception:
            continue
        if '/*' in raw:
            raw = strip_dm_comments(raw)
        stack = []
        for line in raw.splitlines():
            if '//' in line:
                in_q = False
                for i in range(len(line) - 1):
                    c = line[i]
                    if c == '"' and (i == 0 or line[i - 1] != '\\'):
                        in_q = not in_q
                    elif not in_q and c == '/' and line[i + 1] == '/':
                        line = line[:i]
                        break
            if not line.strip():
                continue
            stripped = line.lstrip(' \t')
            lead = line[:len(line) - len(stripped)]
            indent = lead.count('\t') + lead.count(' ') / 4.0
            while stack and stack[-1][0] >= indent:
                stack.pop()
            if stack and stack[-1][2]:
                continue
            if '(' in stripped:
                if stripped.startswith('var/') or re.match(r'^[a-zA-Z_][a-zA-Z0-9_]*\s*=', stripped):
                    pass
                elif re.match(r'^/[a-zA-Z0-9_/]+\s*\(', stripped) or re.match(r'^[a-zA-Z_][a-zA-Z0-9_]*\s*\(', stripped):
                    stack.append((indent, '', True))
                    continue
            if stripped in ('proc', 'verb', 'tmp'):
                stack.append((indent, '', True))
                continue
            if stripped.startswith('/'):
                if stripped.startswith(('/turf', '/obj', '/area', '/mob')):
                    m = re.match(r'^(/[a-zA-Z0-9_/]+)(?:\s+|$)', stripped)
                    if m:
                        path = m.group(1).rstrip('/')
                        stack.append((indent, path, False))
                        props.setdefault(path, {})
                        continue
                else:
                    stack.append((indent, '', True))
                    continue
            if stack and stack[-1][1]:
                cur_path = stack[-1][1]
                m = re.match(r'^(?:var(?:/[a-zA-Z0-9_/]+)*/)?([a-zA-Z_][a-zA-Z0-9_]*)\s*=\s*(.+)$', stripped)
                if m:
                    k, v = m.group(1), m.group(2).strip()
                    if k in INTERESTING:
                        props[cur_path][k] = v
                elif re.match(r'^[a-zA-Z_][a-zA-Z0-9_]*$', stripped):
                    sub = cur_path + '/' + stripped
                    stack.append((indent, sub, False))
                    props.setdefault(sub, {})
                    continue
                elif stripped.startswith('var'):
                    stack.append((indent, cur_path, False))
                    continue

    # Makroların derlemede ürettiği alt türler: karo/trimline çizgileri, renkli borular, /directional/*
    sub_states = {
        '/opposingcorners': '"tile_opposing_corners"',
        '/half': '"tile_half"',
        '/half/contrasted': '"tile_half_contrasted"',
        '/anticorner': '"tile_anticorner"',
        '/anticorner/contrasted': '"tile_anticorner_contrasted"',
        '/fourcorners': '"tile_fourcorners"',
        '/full': '"tile_full"',
        '/diagonal_centre': '"diagonal_centre"',
        '/diagonal_edge': '"diagonal_edge"',
        '/tram': '"tile_tram"',
    }
    ss13_dm.expand_macros(CODE_ROOT, props, sub_states)

    return props

print('1) Parsing PsychonautStationMy DM definitions...')
DM_PROPS = parse_all_dm()
print(f'   Loaded {len(DM_PROPS)} type definitions.')

# Build light defines dictionary from __DEFINES/lights.dm
def parse_light_defines():
    out = dict(DM_COLOR_NAMES)
    fp = os.path.join(CODE_ROOT, '__DEFINES/lights.dm')
    if os.path.exists(fp):
        for line in open(fp, encoding='utf-8', errors='ignore'):
            m = re.match(r'#define\s+(LIGHT_COLOR_[A-Z0-9_]+)\s+"([^"]+)"', line.strip())
            if m:
                out[m.group(1)] = m.group(2)
    return out
DM_COLOR_NAMES.update(parse_light_defines())

_resolve_cache = {}
def resolve(path):
    if path in _resolve_cache:
        return _resolve_cache[path]
    out = {}
    parts = [p for p in path.split('/') if p]
    cur = ''
    for p in parts:
        cur += '/' + p
        if cur in DM_PROPS:
            out.update(DM_PROPS[cur])
    _resolve_cache[path] = out
    return out

# ------------------------------------------------------------------ DMM parser
print(f'2) Parsing {DMM_REL}...')
defs = {}
full_grid = {}
cur_key = cur_items = cur_item = None
depth = 0
in_grid = False
bx = 0
rows = []

with open(DMM_PATH, 'r', encoding='utf-8') as f:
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

# Compute tight bounding box of non-space tiles (with 2-tile padding)
minx = miny = 999
maxx = maxy = 0
for (x, y), k in full_grid.items():
    items = defs.get(k, ())
    turf = next((p for p, _ in items if p.startswith('/turf/')), '')
    if turf and not turf.startswith('/turf/open/space'):
        if x < minx: minx = x
        if x > maxx: maxx = x
        if y < miny: miny = y
        if y > maxy: maxy = y

all_max_x = max((x for x, _ in full_grid), default=255)
all_max_y = max((y for _, y in full_grid), default=255)
PAD_T = 2
OX = max(0, minx - PAD_T)
OY = max(0, miny - PAD_T)
GW = min(all_max_x, maxx + PAD_T) - OX + 1
GH = min(all_max_y, maxy + PAD_T) - OY + 1
print(f'   Full grid: {all_max_x}x{all_max_y} -> bounds x=[{minx}..{maxx}] y=[{miny}..{maxy}]')
print(f'   Cropped 1:1 grid: {GW}x{GH} (offset ox={OX}, oy={OY})')

# ------------------------------------------------------------------ sprite builder
SPR_OUT = {}  # name -> (RGBA Image, L glow Image)
def add_spr(name, im, glow=None, trim=False):
    if name in SPR_OUT:
        return name
    if im is None:
        return None
    im = im.convert('RGBA')
    g = (glow.convert('L') if glow is not None else Image.new('L', im.size))
    if trim:
        b = im.getbbox()
        if b:
            im = im.crop(b)
            g = g.crop(b)
        else:
            return None
    SPR_OUT[name] = (im, g)
    return name

# 2.5D wall front builder (exact joseph-warton style from extract.py!)
def build_wall_front(dmi_path, state_prefix, tint_hex=None, burn=False):
    base_im = get_dmi_frame(dmi_path, state_prefix + '-12') or get_dmi_frame(dmi_path, state_prefix + '-0') or get_dmi_frame(dmi_path, state_prefix)
    if base_im is None:
        return None
    o = Image.new('RGBA', (32, 40), (24, 25, 28, 255))
    if 'iron_wall' in dmi_path or state_prefix == 'wall':
        o.paste(base_im.crop((0, 21, 32, 32)), (0, 0))
        o.paste(base_im.crop((0, 8, 32, 24)), (0, 11))
        o.paste(base_im.crop((0, 21, 32, 32)), (0, 25))
    else:
        o.paste(base_im, (0, 2))
        o.paste(base_im.crop((0, 0, 32, 2)), (0, 0))
    o.paste((58, 60, 65, 255), (0, 35, 32, 36))
    o = ImageEnhance.Brightness(o).enhance(1.32)
    if tint_hex:
        o = tint_im(o, tint_hex)
    if burn:
        random.seed(3)
        bp = o.load()
        for _ in range(300):
            x, y = random.randrange(32), random.randrange(40)
            for i in range(random.randrange(1, 5)):
                if x + i < 32:
                    bp[x + i, y] = tuple(int(v * .4) for v in bp[x + i, y][:3]) + (255,)
    return o

# Core 2.5D wall/window sprites (exact PsychonautStationMy wall DMIs!)
add_spr('wall_front', build_wall_front('icons/turf/walls/wall.dmi', 'wall'))
add_spr('wallIron_front', build_wall_front('icons/turf/walls/iron_wall.dmi', 'iron_wall'))
add_spr('wallR_front', build_wall_front('icons/turf/walls/reinforced_wall.dmi', 'reinforced_wall'))
add_spr('wallRust_front', build_wall_front('icons/turf/walls/rusty_wall.dmi', 'rusty_wall') or build_wall_front('icons/turf/walls/wall.dmi', 'wall', burn=True))
add_spr('wallShuttle_front', build_wall_front('icons/turf/walls/shuttle_wall.dmi', 'shuttle_wall') or build_wall_front('icons/turf/walls/wall.dmi', 'wall', '#7799aa'))
add_spr('wallGold_front', build_wall_front('icons/turf/walls/gold_wall.dmi', 'gold_wall') or build_wall_front('icons/turf/walls/wall.dmi', 'wall', '#ffd255'))
add_spr('wallSilver_front', build_wall_front('icons/turf/walls/silver_wall.dmi', 'silver_wall') or build_wall_front('icons/turf/walls/wall.dmi', 'wall', '#dce6f0'))
add_spr('wallWood_front', build_wall_front('icons/turf/walls/wood_wall.dmi', 'wood_wall') or build_wall_front('icons/turf/walls/wall.dmi', 'wall', '#9c6844'))
add_spr('wallSand_front', build_wall_front('icons/turf/walls/sandstone_wall.dmi', 'sandstone_wall') or build_wall_front('icons/turf/walls/wall.dmi', 'wall', '#d2b48c'))
add_spr('wallTit_front', build_wall_front('icons/turf/walls/titanium_wall.dmi', 'titanium_wall') or build_wall_front('icons/turf/walls/reinforced_wall.dmi', 'reinforced_wall', '#c5d2de'))
add_spr('wallPlastit_front', build_wall_front('icons/turf/walls/plastitanium_wall.dmi', 'plastitanium_wall') or build_wall_front('icons/turf/walls/reinforced_wall.dmi', 'reinforced_wall', '#62666e'))
add_spr('wallCult_front', build_wall_front('icons/turf/walls/cult_wall.dmi', 'cult_wall') or build_wall_front('icons/turf/walls/reinforced_wall.dmi', 'reinforced_wall', '#773333'))
add_spr('wallClock_front', build_wall_front('icons/turf/walls/clockwork_wall.dmi', 'clockwork_wall') or build_wall_front('icons/turf/walls/reinforced_wall.dmi', 'reinforced_wall', '#c49642'))
add_spr('wallPlasma_front', build_wall_front('icons/turf/walls/plasma_wall.dmi', 'plasma_wall') or build_wall_front('icons/turf/walls/wall.dmi', 'wall', '#aa44aa'))
add_spr('wallRock_front', build_wall_front('icons/turf/walls/rock_wall.dmi', 'rock_wall', '#785042') or build_wall_front('icons/turf/walls/iron_wall.dmi', 'iron_wall', '#6e4a3d'))
add_spr('wallBoss_front', build_wall_front('icons/turf/walls/boss_wall.dmi', 'boss_wall') or build_wall_front('icons/turf/walls/reinforced_wall.dmi', 'reinforced_wall', '#5e4c44'))
add_spr('wallRiv_front', build_wall_front('icons/turf/walls/riveted.dmi', 'riveted') or build_wall_front('icons/turf/walls/reinforced_wall.dmi', 'reinforced_wall'))

# Window frames & glass (exact joseph-warton style!)
def build_win_pair(win_dmi, win_state, tint_glass=(90, 165, 200), hi_glass=(205, 235, 250)):
    w = get_dmi_frame(win_dmi, win_state + '-12') or get_dmi_frame('icons/obj/smooth_structures/reinforced_window.dmi', 'reinforced_window-12')
    fr = build_wall_front('icons/turf/walls/wall.dmi', 'wall')
    gl = Image.new('RGBA', (32, 40))
    fr.paste((0, 0, 0, 0), (0, 4, 32, 30))
    fr.paste(w.crop((0, 0, 32, 6)), (0, 4))
    fr.paste(w.crop((0, 26, 32, 32)), (0, 24))
    fr2 = fr.load()
    for y in range(10, 24):
        for x in (0, 1):
            fr2[x, y] = (62, 84, 96, 255)
            fr2[31 - x, y] = (62, 84, 96, 255)
    gp = gl.load()
    for y in range(10, 24):
        for x in range(2, 30):
            s = (x + y) % 21
            gp[x, y] = (hi_glass[0], hi_glass[1], hi_glass[2], 165) if (s < 3 or s == 5) else (tint_glass[0], tint_glass[1], tint_glass[2], 98)
    return fr, gl

fr_r, gl_r = build_win_pair('icons/obj/smooth_structures/reinforced_window.dmi', 'reinforced_window')
add_spr('winFrameR', fr_r); add_spr('glassR', gl_r)
fr_n, gl_n = build_win_pair('icons/obj/smooth_structures/window.dmi', 'window', (110, 185, 215), (220, 245, 255))
add_spr('winFrame', fr_n); add_spr('glass', gl_n)
fr_p, gl_p = build_win_pair('icons/obj/smooth_structures/plasma_window.dmi', 'plasma_window', (165, 65, 195), (235, 165, 255))
add_spr('winFrameP', fr_p); add_spr('glassP', gl_p)
fr_s, gl_s = build_win_pair('icons/obj/smooth_structures/shuttle_window.dmi', 'shuttle_window', (75, 145, 195), (190, 225, 250))
add_spr('winFrameS', fr_s); add_spr('glassS', gl_s)

# Karartılmış (tinted) pencere: çerçeve güçlendirilmiş camla ortak, cam koyu
_, gl_t = build_win_pair('icons/obj/smooth_structures/reinforced_window.dmi', 'reinforced_window', (24, 32, 40), (78, 98, 112))
add_spr('glassT', gl_t.point(lambda v: v) if gl_t.mode != 'RGBA' else Image.merge('RGBA', (*gl_t.split()[:3], gl_t.getchannel('A').point(lambda a: min(255, a * 2)))))

# Thin 2.5D vertical glass pane sprites (for directional counter/booth windows!)
def build_dir_pane(tint_glass=(110, 190, 225), hi_glass=(225, 248, 255), frame_col=(58, 76, 88, 255)):
    im = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
    px = im.load()
    for y in range(2, 32):
        for x in range(32):
            if y in (2, 3, 30, 31) or x in (0, 1, 30, 31):
                px[x, y] = frame_col
            else:
                s = (x + y) % 19
                if s < 3 or s == 5:
                    px[x, y] = (hi_glass[0], hi_glass[1], hi_glass[2], 175)
                else:
                    px[x, y] = (tint_glass[0], tint_glass[1], tint_glass[2], 105)
    return im

add_spr('paneN', build_dir_pane((115, 195, 230), (225, 248, 255), (68, 88, 102, 255)))
add_spr('paneR', build_dir_pane((95, 175, 215), (210, 240, 255), (52, 64, 74, 255)))
add_spr('paneP', build_dir_pane((175, 75, 210), (242, 185, 255), (78, 48, 92, 255)))
add_spr('paneT', build_dir_pane((35, 48, 58), (95, 120, 138), (38, 44, 52, 255)))

# Cam kapı (windoor): karonun kenarında duran sürgülü cam; oyunda `windoor.dmi` üstten görünen 7 px'lik şerittir
def build_windoor(secure):
    im = build_dir_pane((105, 185, 220), (225, 248, 255), (96, 108, 122, 255) if not secure else (122, 62, 58, 255))
    px = im.load()
    fr = px[0, 10]
    for y in range(4, 30):
        for x in (15, 16):
            px[x, y] = fr                                   # iki kanadın birleştiği dikme
    for y in range(15, 20):
        for x in (18, 19):
            px[x, y] = (214, 220, 228, 255)                 # kol
    for x in range(2, 30):
        px[x, 26] = px[x, 27] = fr                          # alt kayıt
        if secure:
            px[x, 9] = fr
    return im

add_spr('paneD', build_windoor(False))
add_spr('paneDS', build_windoor(True))

# Soft contact shadow blob sprite (matching src/sprites.js)
import math as _math
blob_im = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
_bp = blob_im.load()
for _y in range(32):
    for _x in range(32):
        _d = _math.hypot(_x - 15.5, _y - 15.5) / 15.0
        if _d < 1.0:
            _bp[_x, _y] = (0, 0, 0, 135 if _d < 0.55 else (88 if _d < 0.8 else 42))
add_spr('blob', blob_im)

# Wall top bitmask sets (4-bit N=1,S=2,E=4,W=8 plus 8-bit)
WALL_KINDS = {
    'iw': ('icons/turf/walls/wall.dmi', 'wall', 'wall_front'),
    'irw': ('icons/turf/walls/iron_wall.dmi', 'iron_wall', 'wallIron_front'),
    'rw': ('icons/turf/walls/reinforced_wall.dmi', 'reinforced_wall', 'wallR_front'),
    'sw': ('icons/turf/walls/shuttle_wall.dmi', 'shuttle_wall', 'wallShuttle_front'),
    'gw': ('icons/turf/walls/gold_wall.dmi', 'gold_wall', 'wallGold_front'),
    'siw': ('icons/turf/walls/silver_wall.dmi', 'silver_wall', 'wallSilver_front'),
    'ww': ('icons/turf/walls/wood_wall.dmi', 'wood_wall', 'wallWood_front'),
    'saw': ('icons/turf/walls/sandstone_wall.dmi', 'sandstone_wall', 'wallSand_front'),
    'tw': ('icons/turf/walls/titanium_wall.dmi', 'titanium_wall', 'wallTit_front'),
    'ptw': ('icons/turf/walls/plastitanium_wall.dmi', 'plastitanium_wall', 'wallPlastit_front'),
    'cw': ('icons/turf/walls/cult_wall.dmi', 'cult_wall', 'wallCult_front'),
    'clw': ('icons/turf/walls/clockwork_wall.dmi', 'clockwork_wall', 'wallClock_front'),
    'pw': ('icons/turf/walls/plasma_wall.dmi', 'plasma_wall', 'wallPlasma_front'),
    'rk': ('icons/turf/walls/rock_wall.dmi', 'rock_wall', 'wallRock_front'),
    'bw': ('icons/turf/walls/boss_wall.dmi', 'boss_wall', 'wallBoss_front'),
    'rv': ('icons/turf/walls/riveted.dmi', 'riveted', 'wallRiv_front'),
}
WALL_STATES = {}
for wk, (wdmi, wpref, _) in WALL_KINDS.items():
    D = load_dmi(wdmi)
    if D:
        avail = set()
        for st in D.states:
            if st.startswith(wpref + '-'):
                try:
                    k = int(st.split('-')[-1])
                    if k < 16 or k in (46,47,78,79,110,111,21,23,29,31,38,39,55,63,74,75,95,127,137,139,141,143,157,159,175,191,203,207,223,239,255):
                        add_spr(f'{wk}{k}', D.get(st))
                        avail.add(k)
                except: pass
        WALL_STATES[wk] = avail
    else:
        WALL_STATES[wk] = set()

def wall_kind_of(path):
    if '/boss' in path: return 'bw'
    if 'riveted' in path: return 'rv'
    if 'plastitanium' in path: return 'ptw'
    if 'titanium' in path: return 'tw'
    if 'r_wall' in path or 'reinforced' in path or 'vault' in path or 'indestructible' in path:
        return 'rw'
    if 'shuttle' in path: return 'sw'
    if 'gold' in path: return 'gw'
    if 'silver' in path: return 'siw'
    if 'wood' in path: return 'ww'
    if 'sandstone' in path: return 'saw'
    if 'cult' in path: return 'cw'
    if 'clock' in path or 'brass' in path: return 'clw'
    if 'plasma' in path: return 'pw'
    if '/mineral/iron' in path: return 'irw'
    if path.startswith('/turf/closed/mineral/') or 'rock' in path: return 'rk'
    return 'iw'

def window_kind_of(path):
    if 'plasma' in path: return 'P'
    if 'shuttle' in path: return 'S'
    if 'tinted' in path: return 'T'
    if 'reinforced' in path or 'rwindow' in path: return 'R'
    return 'N'

def table_kind_of(path):
    if 'wood/poker' in path: return ('icons/obj/smooth_structures/poker_table.dmi', 'poker_table', 'tb_poker', '#885838')
    if 'wood/fancy' in path: return ('icons/obj/smooth_structures/fancy_table.dmi', 'fancy_table', 'tb_fancy', '#7a4545')
    if 'wood' in path: return ('icons/obj/smooth_structures/wood_table.dmi', 'wood_table', 'tb_wood', '#6d4728')
    if 'glass/plasma' in path: return ('icons/obj/smooth_structures/plasma_glass_table.dmi', 'plasma_glass_table', 'tb_pglass', '#8844aa')
    if 'glass/reinforced' in path: return ('icons/obj/smooth_structures/reinforced_glass_table.dmi', 'reinforced_glass_table', 'tb_rglass', '#668899')
    if 'glass' in path: return ('icons/obj/smooth_structures/glass_table.dmi', 'glass_table', 'tb_glass', '#7799aa')
    if 'reinforced/brass' in path or 'brass' in path: return ('icons/obj/smooth_structures/brass_table.dmi', 'brass_table', 'tb_brass', '#aa8438')
    if 'reinforced' in path: return ('icons/obj/smooth_structures/reinforced_table.dmi', 'reinforced_table', 'tb_reinf', '#505660')
    if 'bronze' in path: return ('icons/obj/smooth_structures/brass_table.dmi', 'brass_table', 'tb_brass', '#997038')
    if 'abductor' in path or 'alien' in path: return ('icons/obj/smooth_structures/alien_table.dmi', 'alien_table', 'tb_alien', '#557766')
    return ('icons/obj/smooth_structures/table.dmi', 'table', 'tb_iron', '#4b5058')

# Pre-extract 16 basic 4-bit smooth table sprites
TABLE_CACHE = set()
for tdmi, tpref, tk, _ in [
    ('icons/obj/smooth_structures/table.dmi', 'table', 'tb_iron', ''),
    ('icons/obj/smooth_structures/wood_table.dmi', 'wood_table', 'tb_wood', ''),
    ('icons/obj/smooth_structures/glass_table.dmi', 'glass_table', 'tb_glass', ''),
    ('icons/obj/smooth_structures/reinforced_table.dmi', 'reinforced_table', 'tb_reinf', ''),
    ('icons/obj/smooth_structures/reinforced_glass_table.dmi', 'reinforced_glass_table', 'tb_rglass', ''),
    ('icons/obj/smooth_structures/plasma_glass_table.dmi', 'plasma_glass_table', 'tb_pglass', ''),
    ('icons/obj/smooth_structures/poker_table.dmi', 'poker_table', 'tb_poker', ''),
    ('icons/obj/smooth_structures/fancy_table.dmi', 'fancy_table', 'tb_fancy', ''),
    ('icons/obj/smooth_structures/brass_table.dmi', 'brass_table', 'tb_brass', ''),
]:
    D = load_dmi(tdmi)
    if D:
        for k in range(16):
            st = f'{tpref}-{k}'
            if st in D.states:
                add_spr(f'{tk}_{k}', D.get(st))
                TABLE_CACHE.add(f'{tk}_{k}')

# Pre-extract carpets (8-bit edge bitmask sets)
for ck in ('carpet', 'carpet_royalblue', 'carpet_red', 'carpet_purple', 'carpet_green', 'carpet_black', 'carpet_orange', 'carpet_blue', 'carpet_cyan'):
    D = load_dmi(f'icons/turf/floors/{ck}.dmi')
    if D:
        for s in (0, 15, 21, 23, 29, 31, 38, 39, 46, 47, 55, 63, 74, 75, 78, 79, 95, 110, 111, 127, 137, 139, 141, 143, 157, 159, 175, 191, 203, 207, 223, 239, 255):
            st = f'{ck}-{s}'
            if st in D.states:
                add_spr(f'{ck}_{s}', D.get(st))

# Generic sprite extractor with smart compositing & caching
_sig_to_name = {}
# Filmler (build.floor / core / alan) bu zeminleri adıyla çağırır: harita değişip sıra kaysa da ad aynı kalır, başka sprite bu adı alamaz
SABIT_AD = {'floor': 's12', 'white': 's58', 'freezer': 's72', 'darkfull': 's88', 'wood': 's358', 'engine': 's373'}
SABIT_AD = {('icons/turf/floors.dmi', st, 2, None, 255, (), (), 'none', False, 0): ad for st, ad in SABIT_AD.items()}
def ensure_sprite(dmi_path, state, dir_num=2, color=None, alpha=255, extra_overlays=(), glow_mode='auto', trim=False, force_name=None, frame=0, glow_overlays=()):
    sig = (dmi_path, state, dir_num, color, int(alpha), tuple(extra_overlays), tuple(glow_overlays), glow_mode, trim, frame)
    if sig in _sig_to_name:
        return _sig_to_name[sig]
    im = get_dmi_frame(dmi_path, state, dir_num, frame)
    if im is None:
        return None
    if color and color != '#ffffff':
        im = tint_im(im, color)
    g = Image.new('L', im.size)
    if glow_mode == 'full':
        g = mask_glow(im, 230)
    elif glow_mode == 'lamp':
        g = Image.new('L', im.size)
        im = im.copy()
        qp = im.load(); gp = g.load()
        for y in range(im.height):
            for x in range(im.width):
                r, gr, b, a = qp[x, y]
                if a > 60 and (r + gr + b) > 360:
                    qp[x, y] = (255, 248, 228, a)
                    gp[x, y] = 240
    elif glow_mode == 'floor_lamp':
        g = Image.new('L', im.size)
        im = im.copy()
        qp = im.load(); gp = g.load()
        cx_l, cy_l = (im.width - 1) / 2.0, (im.height - 1) / 2.0
        for y in range(im.height):
            for x in range(im.width):
                r, gr, b, a = qp[x, y]
                d2 = (x - cx_l) ** 2 + (y - cy_l) ** 2
                if a > 60 and d2 <= 23.0 and (r + gr + b) >= 220:
                    f = max(0.0, 1.0 - d2 / 28.0)
                    qp[x, y] = (255, int(244 + 8 * f), int(208 + 26 * f), a)
                    gp[x, y] = int(205 + 45 * f)
    elif glow_mode == 'soft':
        g = auto_glow_from_bright(im, 140, 220, 170)

    # Composite overlays (e.g. airlock fill_closed, computer screen/keyboard, closet door, vending light mask, bed sheets)
    for ov in extra_overlays:
        ov_path, ov_state, ov_dir, ov_col, ov_glow = ov
        oim = get_dmi_frame(ov_path, ov_state, ov_dir or dir_num, 0)
        if oim is None:
            continue
        if ov_col and ov_col != '#ffffff':
            oim = tint_im(oim, ov_col)
        im = stack_im(im, oim)
        if ov_glow:
            og = mask_glow(oim, ov_glow)
            if og.size != g.size:
                ng = Image.new('L', im.size)
                ng.paste(g, ((im.width - g.width) // 2, im.height - g.height))
                g = ng
            ng2 = Image.new('L', im.size)
            ng2.paste(og, ((im.width - og.width) // 2, im.height - og.height))
            g = ImageChops.lighter(g, ng2)

    # Emissive-only light masks: boost glow channel ONLY so RGB glass/products stay crisp
    for gv in glow_overlays:
        gv_path, gv_state, gv_dir, gv_glow = gv
        gim = get_dmi_frame(gv_path, gv_state, gv_dir or dir_num, 0)
        if gim is None:
            continue
        gg = mask_glow(gim, gv_glow)
        if gg.size != g.size:
            ng = Image.new('L', im.size)
            ng.paste(g, ((im.width - g.width) // 2, im.height - g.height))
            g = ng
        ng2 = Image.new('L', im.size)
        ng2.paste(gg, ((im.width - gg.width) // 2, im.height - gg.height))
        g = ImageChops.lighter(g, ng2)

    if alpha < 254:
        im = apply_alpha(im, alpha)
    if trim:
        b = im.getbbox()
        if not b:
            return None
        im = im.crop(b)
        g = g.crop(b)
    if im.width == 0 or im.height == 0:
        return None

    name = force_name or SABIT_AD.get(sig) or f's{len(_sig_to_name)}'
    if not force_name and sig not in SABIT_AD and name in SABIT_AD.values():
        name += 'x'
    add_spr(name, im, g)
    _sig_to_name[sig] = name
    return name

# ------------------------------------------------------------------ classify & extract tiles
print('3) Building 1-to-1 MetaStation map & extracting sprites...')

# Helper: extract dir from path suffix or props
def get_dir(path, props, base_props):
    d = parse_int(props.get('dir'))
    if d is None:
        m = re.search(r'/directional/(north|south|east|west)$', path)
        if m:
            return NAME_TO_DIR[m.group(1)]
        d = parse_int(base_props.get('dir'), 2)
    return d if d in DIR_MAP else 2

# Precompute cell wall/table/carpet/window flags in cropped coords
wall_grid = {}    # (x, y) -> wall_kind
win_grid = {}     # (x, y) -> win_kind
table_grid = {}   # (x, y) -> (tk, skirt_hex)
carpet_grid = {}  # (x, y) -> carpet_key
floor_kind_grid = {}  # (x, y) -> 'space' | 'wall' | 'plating' | 'glass' | 'floor'

SKIP_PREFIXES = (
    '/obj/effect/landmark',
    '/obj/effect/spawner',
    '/obj/effect/mapping_helpers/airlock',
    '/obj/effect/mapping_helpers/custom_icon',
    '/obj/effect/mapping_helpers/no_lava',
    '/obj/effect/mapping_helpers/sunlight',
    '/obj/effect/mapping_helpers/broken_floor',
    '/obj/effect/mapping_helpers/burnt_floor',
    '/obj/effect/step_trigger',
    '/obj/effect/light_emitter',
    '/obj/effect/abstract',
    '/obj/effect/forcefield',
    '/obj/docking_port',
    '/obj/effect/baseturf_helper',
    '/obj/effect/mob_spawn',
    '/obj/effect/decal/remains',
    '/obj/machinery/navbeacon',
)

def is_open_floor_for_pipes(turf_path):
    # Strictly NO removable floor tile on top (only plating, catwalk grating, space, chasm, lava)
    if turf_path.startswith('/turf/open/floor/plating') or turf_path.startswith('/turf/open/floor/catwalk_floor'):
        return True
    if turf_path.startswith('/turf/open/space') or turf_path.startswith('/turf/open/chasm') or turf_path.startswith('/turf/open/lava'):
        return True
    return False

def is_hidden_pipe_or_cable(path):
    if path.startswith('/obj/structure/cable'):
        return True
    if '/hidden' in path or path.startswith('/obj/machinery/duct') or path.startswith('/obj/structure/disposalpipe/segment') or path.startswith('/obj/structure/disposalpipe/junction'):
        return True
    return False

# Precompute cable, lattice, catwalk, pipe, duct, disposal, door & power-node maps for exact SS13 auto-connection!
cable_grid = {}      # (cx, cy) -> list of (layer_prefix, color_hex)
power_nodes = set()
lattice_grid = set()
catwalk_grid = set()
pipe_grid = {}       # layer_key -> set of (cx, cy)
pipe_comp_grid = set()
disp_grid = set()
duct_grid = set()
door_grid = set()
lava_grid = set()

# Load real official & contraband poster icon_states directly from PsychonautStationMy
def _load_poster_pool(dm_rel):
    p_path = os.path.join(PS_ROOT, dm_rel)
    pD = load_dmi('icons/obj/poster.dmi')
    if not os.path.exists(p_path) or not pD:
        return []
    txt = open(p_path, encoding='utf-8', errors='replace').read()
    out = []
    for st in re.findall(r'icon_state\s*=\s*"([^"]+)"', txt):
        if st and 'rolled' not in st and 'random' not in st and st in pD.states and st not in out:
            out.append(st)
    return out

OFFICIAL_POSTERS = _load_poster_pool('code/game/objects/effects/posters/official.dm') or ['nanotrasen_logo', 'help_others', 'here_for_your_safety']
CONTRABAND_POSTERS = _load_poster_pool('code/game/objects/effects/posters/contraband.dm') or ['syndicate_recruitment', 'clown', 'grey_tide']
ALL_POSTERS = OFFICIAL_POSTERS + CONTRABAND_POSTERS
print(f'   Loaded real game posters: {len(OFFICIAL_POSTERS)} official, {len(CONTRABAND_POSTERS)} contraband')

def resolve_poster_state(p, pr, base, cx, cy):
    """Return (icon, state) for any poster path including official/contraband/any random posters."""
    icon = parse_str(pr.get('icon') or base.get('icon')) or 'icons/obj/poster.dmi'
    state = parse_str(pr.get('icon_state') or base.get('icon_state'))
    if 'contraband/random' in p or state == 'random_contraband':
        return ('icons/obj/poster.dmi', CONTRABAND_POSTERS[(cx * 17 + cy * 31) % len(CONTRABAND_POSTERS)])
    if 'official/random' in p or state == 'random_official':
        return ('icons/obj/poster.dmi', OFFICIAL_POSTERS[(cx * 13 + cy * 29) % len(OFFICIAL_POSTERS)])
    if 'poster/random' in p or state == 'random_anything':
        return ('icons/obj/poster.dmi', ALL_POSTERS[(cx * 19 + cy * 23) % len(ALL_POSTERS)])
    if 'poster/ripped' in p:
        return ('icons/obj/poster.dmi', 'poster_ripped')
    if state and icon == 'icons/obj/poster.dmi':
        pD = load_dmi('icons/obj/poster.dmi')
        if pD and state not in pD.states:
            return ('icons/obj/poster.dmi', ALL_POSTERS[(cx * 11 + cy * 7) % len(ALL_POSTERS)])
    return (icon, state)

def is_power_node(path):
    return any(k in path for k in (
        '/machinery/power/apc', '/machinery/power/smes', '/machinery/power/terminal',
        '/machinery/power/solar', '/machinery/power/port_gen', '/machinery/power/rtg',
        '/machinery/power/emitter', '/machinery/power/supermatter_crystal',
    ))

def pipe_layer_of(path):
    if '/heat_exchanging/' in path: return 'he'
    if 'layer1' in path: return '1'
    if 'layer2' in path or '/scrubbers' in path: return '2'
    if 'layer4' in path or '/supply' in path: return '4'
    if 'layer5' in path: return '5'
    return '3'

def pipe_color_of(path, fallback=None):
    if fallback: return fallback
    if '/supply' in path or '/blue' in path: return '#4aa3d8'
    if '/scrubbers' in path or '/red' in path: return '#d84a42'
    if '/cyan' in path: return '#38c4cc'
    if '/purple' in path: return '#9b59d0'
    if '/yellow' in path: return '#e6c840'
    if '/green' in path: return '#46b868'
    if '/orange' in path: return '#e68632'
    if '/dark' in path: return '#5a606c'
    if '/heat_exchanging/' in path: return '#78685c'
    return '#b4bcc4'

def is_pipe_comp(path):
    return any(k in path for k in (
        '/atmospherics/components/', '/machinery/meter', '/atmospherics/pipe/layer_manifold',
    ))

def is_disp_node(path):
    return path.startswith('/obj/structure/disposalpipe/') or '/machinery/disposal/bin' in path or '/deliveryChute' in path

# ------------------------------------------------------------------ rastgele üreticiler
# `/obj/effect/spawner/random` vardiya başında ganimet listesinden gerçek eşya üretir. Aynı liste, aynı ağırlıklar;
# tohum karonun konumudur, bu yüzden harita her üretimde aynı çıkar.
ELDE_ISLENEN = ('/obj/effect/spawner/random/entertainment/arcade', '/obj/effect/spawner/random/entertainment/slot_machine',
                '/obj/effect/spawner/random/entertainment/gambling')
HAZIR_URETICI = {
    '/obj/effect/spawner/holiday/bar_keg': '/obj/effect/spawner/random/food_or_drink/keg',
    '/obj/effect/spawner/surgery_tray/full': '/obj/item/surgery_tray/full',
    '/obj/effect/spawner/surgery_tray/full/morgue': '/obj/item/surgery_tray/full/morgue',
}
GRAFITI = ('rune1', 'rune3', 'rune5', 'amyjon', 'face', 'matt', 'revolution', 'engie', 'guy', 'end', 'dwarf', 'uboa', 'body', 'star',
           'prolizard', 'antilizard', 'danger', 'biohazard', 'peace', 'like', 'skull', 'nay', 'heart', 'carp', 'ghost', 'clown', 'corgi', 'cat')
SPAWN = ss13_dm.Spawners(CODE_ROOT, DM_PROPS)
cell_items = {}
def items_at(x, y):
    return cell_items.get((x, y)) or defs.get(full_grid.get((OX + x, OY + y)), ())

def _acik_yol(x0, y0, x1, y1):
    n = max(abs(x1 - x0), abs(y1 - y0))
    for i in range(1, n + 1):
        t = next((p for p, _ in items_at(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)) if p.startswith('/turf/')), '/turf/closed')
        if t.startswith('/turf/closed') or '/space' in t:
            return False
    return True

_sac = []
uretilen = Counter()
for cy in range(GH):
    for cx in range(GW):
        its = items_at(cx, cy)
        if not any('/obj/effect/spawner/' in p and p not in ELDE_ISLENEN for p, _ in its):
            continue
        out = []
        for i, (p, pr) in enumerate(its):
            if p in HAZIR_URETICI:
                p = HAZIR_URETICI[p]
            if not p.startswith('/obj/effect/spawner/random/') or p in ELDE_ISLENEN:
                out.append((p, pr))
                continue
            for q, qr, rad in SPAWN.expand(p, pr, ss13_dm.seeded(cx + OX, cy + OY, i, p)):
                if q.startswith('/obj/effect/decal/cleanable/crayon') and '/graffiti' in p:
                    g = ss13_dm.seeded(cx, cy, 'grafiti')
                    qr = dict(qr, icon_state=f'"{g.choice(GRAFITI)}"', color='"#%s"' % ''.join(g.choice('3456789abc') for _ in range(3)))
                uretilen[q] += 1
                if rad:
                    _sac.append((cx, cy, q, qr, rad))
                else:
                    out.append((q, qr))
        cell_items[(cx, cy)] = out
for n, (x, y, q, qr, rad) in enumerate(_sac):                # saçılanlar: duvar aşmadan yakın bir karoya
    g = ss13_dm.seeded(x, y, n, q)
    aday = [(x + dx, y + dy) for dx in range(-rad, rad + 1) for dy in range(-rad, rad + 1)
            if 0 <= x + dx < GW and 0 <= y + dy < GH and _acik_yol(x, y, x + dx, y + dy)]
    c = g.choice(aday) if aday else (x, y)
    cell_items[c] = list(items_at(*c)) + [(q, qr)]
print(f'   Rastgele üreticiler: {sum(uretilen.values())} eşya ({len(uretilen)} tür)')

ATMOS = ss13_dm.Atmos()
atmos_node = {}      # (cx, cy, sıra) -> düğüm

def is_smooth_table(path):
    # Ameliyat ve tekerlekli masalar birbirine eklenmez; kendi sprite'larıyla durur
    return path.startswith('/obj/structure/table') and not path.startswith(('/obj/structure/table/optable', '/obj/structure/table/rolling'))

# First pass: grid classification
for cy in range(GH):
    gy = OY + cy
    for cx in range(GW):
        gx = OX + cx
        k = full_grid.get((gx, gy))
        if not k:
            floor_kind_grid[(cx, cy)] = 'space'
            continue
        items = items_at(cx, cy)
        turf_p = next((p for p, _ in items if p.startswith('/turf/')), '/turf/open/space/basic')
        if turf_p.startswith('/turf/closed/wall') or turf_p.startswith('/turf/closed/mineral') or turf_p.startswith('/turf/closed/indestructible'):
            wall_grid[(cx, cy)] = wall_kind_of(turf_p)
            floor_kind_grid[(cx, cy)] = 'wall'
        elif turf_p.startswith('/turf/open/space'):
            floor_kind_grid[(cx, cy)] = 'space'
        elif '/plating' in turf_p:
            floor_kind_grid[(cx, cy)] = 'plating'
        elif '/glass' in turf_p:
            floor_kind_grid[(cx, cy)] = 'glass'
        else:
            floor_kind_grid[(cx, cy)] = 'floor'
        if turf_p.startswith('/turf/open/lava'):
            lava_grid.add((cx, cy))
        if turf_p.startswith('/turf/open/floor/carpet'):
            if 'royalblue' in turf_p: carpet_grid[(cx, cy)] = 'carpet_royalblue'
            elif 'red' in turf_p: carpet_grid[(cx, cy)] = 'carpet_red'
            elif 'purple' in turf_p: carpet_grid[(cx, cy)] = 'carpet_purple'
            elif 'green' in turf_p: carpet_grid[(cx, cy)] = 'carpet_green'
            elif 'black' in turf_p: carpet_grid[(cx, cy)] = 'carpet_black'
            elif 'orange' in turf_p: carpet_grid[(cx, cy)] = 'carpet_orange'
            elif 'blue' in turf_p: carpet_grid[(cx, cy)] = 'carpet_blue'
            elif 'cyan' in turf_p: carpet_grid[(cx, cy)] = 'carpet_cyan'
            else: carpet_grid[(cx, cy)] = 'carpet'

        for ii, (p, pr) in enumerate(items):
            if p.startswith('/obj/machinery/atmospherics/'):
                bp = resolve(p)
                atmos_node[(cx, cy, ii)] = ATMOS.add(cx, cy, p, {**bp, **pr}, get_dir(p, pr, bp),
                                                     parse_hex_color(pr.get('color') or bp.get('color')) if '/pipe/' in p or '/pump/o' in p else None)
            if p.startswith('/obj/effect/spawner/structure/window') or (p.startswith('/obj/structure/window/') and 'fulltile' in p):
                win_grid[(cx, cy)] = window_kind_of(p)
            elif is_smooth_table(p):
                table_grid[(cx, cy)] = table_kind_of(p)
            elif p.startswith('/obj/structure/falsewall'):
                wall_grid[(cx, cy)] = wall_kind_of(p)
                floor_kind_grid[(cx, cy)] = 'wall'
            elif p.startswith('/obj/structure/cable'):
                lp = 'l3' if 'layer3' in p else ('l1' if 'layer1' in p else 'l2')
                col = parse_hex_color(pr.get('color') or resolve(p).get('color')) or '#ffff00'
                cable_grid.setdefault((cx, cy), []).append((lp, col))
            elif is_power_node(p):
                power_nodes.add((cx, cy))
            elif p.startswith('/obj/structure/lattice/catwalk'):
                catwalk_grid.add((cx, cy))
            elif p.startswith('/obj/structure/lattice'):
                lattice_grid.add((cx, cy))
            elif p.startswith('/obj/machinery/atmospherics/pipe/'):
                pl = pipe_layer_of(p)
                pipe_grid.setdefault(pl, set()).add((cx, cy))
            elif is_pipe_comp(p):
                pipe_comp_grid.add((cx, cy))
            elif is_disp_node(p):
                disp_grid.add((cx, cy))
            elif p.startswith('/obj/machinery/duct') or p.startswith('/obj/machinery/plumbing/'):
                duct_grid.add((cx, cy))
            elif p.startswith('/obj/machinery/door/') and not p.startswith('/obj/machinery/door/firedoor') and 'preopen' not in p:
                door_grid.add((cx, cy))

# Helper to pick best 8-bit/4-bit state for walls & carpets
def pick_wall_top(wk, cx, cy):
    avail = WALL_STATES.get(wk, set())
    if not avail:
        return None
    def is_w(x, y):
        return (x, y) in wall_grid
    n, s, e, w = is_w(cx, cy - 1), is_w(cx, cy + 1), is_w(cx + 1, cy), is_w(cx - 1, cy)
    m4 = (1 if n else 0) | (2 if s else 0) | (4 if e else 0) | (8 if w else 0)
    m8 = m4
    if n and e and is_w(cx + 1, cy - 1): m8 |= 16
    if s and e and is_w(cx + 1, cy + 1): m8 |= 32
    if s and w and is_w(cx - 1, cy + 1): m8 |= 64
    if n and w and is_w(cx - 1, cy - 1): m8 |= 128
    if m8 in avail: return f'{wk}{m8}'
    if m4 in avail: return f'{wk}{m4}'
    return f'{wk}0' if 0 in avail else f'{wk}{next(iter(avail))}'

def pick_carpet(ck, cx, cy):
    def is_c(x, y): return carpet_grid.get((x, y)) == ck
    n, s, e, w = is_c(cx, cy - 1), is_c(cx, cy + 1), is_c(cx + 1, cy), is_c(cx - 1, cy)
    m = (1 if n else 0) | (2 if s else 0) | (4 if e else 0) | (8 if w else 0)
    if n and e and is_c(cx + 1, cy - 1): m |= 16
    if s and e and is_c(cx + 1, cy + 1): m |= 32
    if s and w and is_c(cx - 1, cy + 1): m |= 64
    if n and w and is_c(cx - 1, cy - 1): m |= 128
    if f'{ck}_{m}' in SPR_OUT: return f'{ck}_{m}'
    m4 = m & 15
    if f'{ck}_{m4}' in SPR_OUT: return f'{ck}_{m4}'
    if f'{ck}_255' in SPR_OUT: return f'{ck}_255'
    return None

# Extract special damage / broken / burnt / lamp / glass pane overlays
add_spr('broken_floor', get_dmi_frame('icons/turf/damaged.dmi', 'damaged3'))
add_spr('burnt_floor', get_dmi_frame('icons/turf/damaged.dmi', 'floorscorched1'))
add_spr('grille', get_dmi_frame('icons/obj/structures.dmi', 'grille'), trim=False)
add_spr('lattice', get_dmi_frame('icons/obj/smooth_structures/lattice.dmi', 'lattice-0'))
add_spr('catwalk', get_dmi_frame('icons/obj/smooth_structures/catwalk.dmi', 'catwalk-0') or get_dmi_frame('icons/turf/floors.dmi', 'plating'))

# Lamp sprites
tb = get_dmi_frame('icons/obj/lighting.dmi', 'tube')
if tb:
    bb = tb.getbbox()
    tb_c = tb.crop(bb) if bb else tb
    on = tb_c.copy(); gm = Image.new('L', tb_c.size)
    qp = on.load(); gp = gm.load()
    for x in range(max(1, 3), max(1, tb_c.width - 3)):
        for y in range(tb_c.height):
            if qp[x, y][3]:
                qp[x, y] = (255, 248, 228, 255)
                gp[x, y] = 255
    add_spr('lampOn', on, gm)
sm_l = get_dmi_frame('icons/obj/lighting.dmi', 'bulb', 1)
if sm_l:
    bb = sm_l.getbbox()
    sm_c = sm_l.crop(bb) if bb else sm_l
    on2 = sm_c.copy(); gm2 = Image.new('L', sm_c.size)
    off2 = sm_c.copy()
    qp2 = on2.load(); gp2 = gm2.load(); op2 = off2.load()
    for y in range(sm_c.height):
        for x in range(sm_c.width):
            r, gr, b, a = qp2[x, y]
            if not a:
                continue
            if y >= 2 and y <= sm_c.height - 2 and max(r, gr, b) > 105:
                qp2[x, y] = (255, 246, 218, 255)
                gp2[x, y] = 245
                op2[x, y] = (92, 94, 102, 255)
            elif y <= 1:
                # crisp dark metal wall bracket at top
                qp2[x, y] = (58, 62, 72, 255)
                op2[x, y] = (58, 62, 72, 255)
    # Add subtle 1px wall-plate shoulders on top rows for a grounded sconce silhouette
    sconce = Image.new('RGBA', (sm_c.width + 4, sm_c.height))
    sconce_g = Image.new('L', (sm_c.width + 4, sm_c.height))
    sconce_off = Image.new('RGBA', (sm_c.width + 4, sm_c.height))
    for x in range(1, sm_c.width + 3):
        sconce.putpixel((x, 0), (46, 50, 58, 255))
        sconce.putpixel((x, 1), (74, 78, 88, 255))
        sconce_off.putpixel((x, 0), (46, 50, 58, 255))
        sconce_off.putpixel((x, 1), (74, 78, 88, 255))
    sconce.alpha_composite(on2, (2, 0))
    sconce_g.paste(gm2, (2, 0))
    sconce_off.alpha_composite(off2, (2, 0))
    add_spr('bulbOn', sconce, sconce_g)
    add_spr('bulbOff', sconce_off)

# Solid white 4x4 sprite for crisp tinted 3D geometry (railings, table legs, kickplates)
add_spr('whitepx', Image.new('RGBA', (4, 4), (255, 255, 255, 255)))

# Pixel-art SS13 metal cabinet textures (side, top, back) so 3D lockers/vendors/smartfridges match 1-to-1!
def _build_cabinet_textures():
    # cabSide: 16x32 vertical brushed steel panel with dark ink border, recessed seam, and lower louver vents
    sw, sh = 16, 32
    si = Image.new('RGBA', (sw, sh), (185, 190, 198, 255))
    sp = si.load()
    for y in range(sh):
        for x in range(sw):
            if x in (0, sw - 1) or y in (0, sh - 1):
                sp[x, y] = (46, 50, 58, 255)
            elif y == 1 or x == 1:
                sp[x, y] = (232, 236, 242, 255)  # top/left specular bevel
            elif y == sh - 2 or x == sw - 2:
                sp[x, y] = (108, 114, 124, 255)  # bottom/right shadow bevel
            elif y == 3:
                sp[x, y] = (128, 134, 144, 255)  # lid seam
            elif x == 3 or x == sw - 4:
                sp[x, y] = (148, 154, 164, 255) if (4 <= y <= sh - 5) else (185, 190, 198, 255)
            elif 4 <= x <= sw - 5 and y in (22, 24, 26):
                sp[x, y] = (86, 92, 102, 255)    # lower air vents
            elif 4 <= x <= sw - 5 and y in (23, 25, 27):
                sp[x, y] = (214, 218, 224, 255)  # vent highlight
            else:
                v = 186 + (6 if (x + y) % 7 == 0 else (-5 if (x * 3 + y) % 9 == 0 else 0))
                v -= int((y / sh) * 24)
                sp[x, y] = (v, v + 3, v + 7, 255)
    add_spr('cabSide', si)

    # cabTop: 20x16 roof panel with crisp rim bevel and tiny rear vents
    tw, th = 20, 16
    ti = Image.new('RGBA', (tw, th), (200, 204, 212, 255))
    tp = ti.load()
    for y in range(th):
        for x in range(tw):
            if x in (0, tw - 1) or y in (0, th - 1):
                tp[x, y] = (46, 50, 58, 255)
            elif y == 1 or x == 1:
                tp[x, y] = (238, 242, 246, 255)
            elif y == th - 2 or x == tw - 2:
                tp[x, y] = (126, 132, 142, 255)
            elif 3 <= x <= tw - 4 and y in (3, 4):
                tp[x, y] = (112, 118, 128, 255) if x % 2 == 0 else (168, 174, 184, 255)
            elif 3 <= x <= tw - 4 and 6 <= y <= th - 4:
                v = 192 + (5 if (x + y) % 5 == 0 else 0)
                tp[x, y] = (v, v + 3, v + 6, 255)
    add_spr('cabTop', ti)

    # cabBack: 20x32 rear steel panel with corner rivets, vertical seam, and upper/lower cooling grilles
    bw, bh = 20, 32
    bi = Image.new('RGBA', (bw, bh), (156, 162, 172, 255))
    bp = bi.load()
    for y in range(bh):
        for x in range(bw):
            if x in (0, bw - 1) or y in (0, bh - 1):
                bp[x, y] = (40, 44, 52, 255)
            elif y == 1 or x == 1:
                bp[x, y] = (192, 198, 206, 255)
            elif y == bh - 2 or x == bw - 2:
                bp[x, y] = (92, 98, 108, 255)
            elif (x, y) in ((3, 3), (bw - 4, 3), (3, bh - 4), (bw - 4, bh - 4)):
                bp[x, y] = (84, 90, 98, 255)     # rivets
            elif x == bw // 2 and 3 <= y <= bh - 4:
                bp[x, y] = (118, 124, 134, 255)  # center seam
            elif 4 <= x <= bw - 5 and y in (7, 9, 11, 22, 24, 26):
                bp[x, y] = (72, 78, 86, 255)     # cooling grille
            elif 4 <= x <= bw - 5 and y in (8, 10, 12, 23, 25, 27):
                bp[x, y] = (182, 188, 196, 255)
            else:
                v = 158 - int((y / bh) * 18) + (4 if (x + y * 2) % 8 == 0 else 0)
                bp[x, y] = (v, v + 3, v + 7, 255)
    add_spr('cabBack', bi)

_build_cabinet_textures()

def _hex_rgb(h):
    h = (h or '#808890').lstrip('#')
    if len(h) != 6:
        return (128, 136, 144)
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))

def _shade(rgb, f):
    return (max(0, min(255, int(rgb[0] * f))), max(0, min(255, int(rgb[1] * f))), max(0, min(255, int(rgb[2] * f))), 255)

def _tint_rgba(img, rgb):
    out = Image.new('RGBA', img.size, (0, 0, 0, 0))
    cr, cg, cb = rgb
    px, op = img.load(), out.load()
    for y in range(img.size[1]):
        for x in range(img.size[0]):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            op[x, y] = (r * cr // 255, g * cg // 255, b * cb // 255, a)
    return out

def _blend_rgba(dst, src, mode='over'):
    out = dst.copy()
    dp, sp = out.load(), src.load()
    for y in range(dst.size[1]):
        for x in range(dst.size[0]):
            dr, dg, db, da = dp[x, y]
            sr, sg, sb, sa = sp[x, y]
            if sa == 0:
                continue
            a = sa / 255.0
            if mode == 'over':
                oa = a + (da / 255.0) * (1.0 - a)
                if oa > 0:
                    dp[x, y] = (
                        int((sr * a + dr * (da / 255.0) * (1.0 - a)) / oa),
                        int((sg * a + dg * (da / 255.0) * (1.0 - a)) / oa),
                        int((sb * a + db * (da / 255.0) * (1.0 - a)) / oa),
                        int(min(255, oa * 255)),
                    )
            elif mode == 'add':
                dp[x, y] = (min(255, dr + int(sr * a)), min(255, dg + int(sg * a)), min(255, db + int(sb * a)), da)
            elif mode == 'mul':
                if da > 0:
                    mr, mg, mb = dr * sr // 255, dg * sg // 255, db * sb // 255
                    dp[x, y] = (int(dr * (1.0 - a) + mr * a), int(dg * (1.0 - a) + mg * a), int(db * (1.0 - a) + mb * a), da)
            elif mode == 'sub':
                dp[x, y] = (max(0, dr - int(sr * a)), max(0, dg - int(sg * a)), max(0, db - int(sb * a)), da)
    return out

def _dmi_layer(rel_path, state):
    fr = get_dmi_frame(rel_path, state, 2, 0)
    return fr.convert('RGBA') if fr is not None else None

_can_cache = {}
def build_canister_sprite(name_key, main_hex, stripe_hex=None, style='default', stationary=False):
    key = (name_key, main_hex, stripe_hex, style, stationary)
    if key in _can_cache:
        return _can_cache[key]
    mc = _hex_rgb(main_hex)
    sc = _hex_rgb(stripe_hex) if stripe_hex else None
    if stationary:
        base_f = _dmi_layer('icons/obj/pipes_n_cables/stationary_canisters.dmi', 'canister-0')
        im = _tint_rgba(base_f, mc)
        win_col = _hex_rgb('#50b8ff') if name_key == 'oxygen' else (_hex_rgb('#ff4422') if name_key == 'plasma' else (_hex_rgb('#e8f6ff') if name_key == 'air' else mc))
        for ov_name, ov_rgb in (('frame', None), ('window-bg', win_col), ('window-fg', None), ('knob', None)):
            ov = _dmi_layer('icons/obj/pipes_n_cables/stationary_canisters_misc.dmi', ov_name)
            if ov is not None:
                im = _blend_rgba(im, _tint_rgba(ov, ov_rgb) if ov_rgb else ov, 'over')
        gm = Image.new('L', im.size, 0)
        wb = _dmi_layer('icons/obj/pipes_n_cables/stationary_canisters_misc.dmi', 'window-bg')
        if wb is not None:
            wp = wb.load()
            for y in range(wb.size[1]):
                for x in range(wb.size[0]):
                    if wp[x, y][3] > 60:
                        gm.putpixel((x, y), 135 if name_key in ('oxygen', 'plasma') else 95)
    else:
        cp = 'icons/obj/pipes_n_cables/canisters.dmi'
        im = _tint_rgba(_dmi_layer(cp, 'base'), mc)
        add_s = _dmi_layer(cp, 'add_shader')
        mul_s = _dmi_layer(cp, 'multi_shader')
        if add_s is not None:
            im = _blend_rgba(im, add_s, 'add')
        if mul_s is not None:
            im = _blend_rgba(im, mul_s, 'mul')
        if style == 'stripe' and sc:
            st = _dmi_layer(cp, 'stripe')
            if st is not None:
                im = _blend_rgba(im, _tint_rgba(st, sc), 'over')
        elif style == 'double_stripe' and sc:
            st = _dmi_layer(cp, 'double_stripe')
            ds = _dmi_layer(cp, 'double_stripe_shader')
            if st is not None:
                im = _blend_rgba(im, _tint_rgba(st, sc), 'over')
            if ds is not None:
                im = _blend_rgba(im, ds, 'sub')
        elif style == 'hazard' and sc:
            hz = _dmi_layer(cp, 'hazard_stripes')
            if hz is not None:
                im = _blend_rgba(im, _tint_rgba(hz, sc), 'over')
        out_l = _dmi_layer(cp, 'outline')
        lgt_l = _dmi_layer(cp, 'lights')
        win_l = _dmi_layer(cp, 'window-base')
        led_l = _dmi_layer(cp, 'can-2')
        if out_l is not None:
            im = _blend_rgba(im, _tint_rgba(out_l, mc), 'over')
        if lgt_l is not None:
            im = _blend_rgba(im, lgt_l, 'over')
        if win_l is not None:
            im = _blend_rgba(im, _tint_rgba(win_l, mc), 'over')
        if led_l is not None:
            im = _blend_rgba(im, led_l, 'over')
        gm = Image.new('L', im.size, 0)
        if lgt_l is not None:
            lp = lgt_l.load()
            for y in range(lgt_l.size[1]):
                for x in range(lgt_l.size[0]):
                    if lp[x, y][3] > 60 and max(lp[x, y][:3]) > 140:
                        gm.putpixel((x, y), 180)
    # Trim transparent border cleanly so billboard sits grounded on floor
    bbox = im.getbbox()
    if bbox:
        im = im.crop(bbox)
        gm = gm.crop(bbox)
    spr_name = f'can_{"st_" if stationary else ""}{name_key}'
    add_spr(spr_name, im, gm)
    _can_cache[key] = spr_name
    return spr_name

# Helper to build airlock sprite: glass doors use translucent glass_closed (NO opaque fill_closed!), solid doors use non-glowing fill_closed
def airlock_sprite(path, props, base):
    icon = parse_str(props.get('icon') or base.get('icon'))
    if not icon: return None, 0
    D = load_dmi(icon)
    if D is None:
        return None, 0
    st = 'closed' if 'closed' in D.states else (parse_str(base.get('icon_state')) or next(iter(D.states), None))
    is_glass = 1 if ('/glass' in path or path.endswith('/glass') or parse_int(base.get('glass'), 0) == 1) else 0
    ovs = []
    ov_file = parse_str(base.get('overlays_file')) or icon
    oD = load_dmi(ov_file)
    if is_glass:
        if oD and 'glass_closed' in oD.states:
            ovs.append((ov_file, 'glass_closed', 2, None, 0))
        elif 'glass_closed' in D.states:
            ovs.append((icon, 'glass_closed', 2, None, 0))
        else:
            ovs.append(('icons/obj/doors/airlocks/station/overlays.dmi', 'glass_closed', 2, None, 0))
    else:
        if oD and 'fill_closed' in oD.states:
            ovs.append((ov_file, 'fill_closed', 2, None, 0))
        elif 'fill_closed' in D.states:
            ovs.append((icon, 'fill_closed', 2, None, 0))
    return ensure_sprite(icon, st, 2, extra_overlays=ovs, glow_mode='none', trim=False), is_glass

# Determine light color for area / lamp
def area_light_color(area_path):
    if '/engineering' in area_path or '/atmos' in area_path or '/supermatter' in area_path: return '#ffd69a'
    if '/security' in area_path or '/brig' in area_path: return '#ffb8b0'
    if '/medical' in area_path or '/chemistry' in area_path: return '#d8f0ff'
    if '/command' in area_path or '/bridge' in area_path or '/ai' in area_path: return '#bfd8ff'
    if '/science' in area_path or '/xenobiology' in area_path: return '#e4ccff'
    if '/cargo' in area_path or '/mining' in area_path: return '#ffe0ad'
    if '/maintenance' in area_path: return '#e8be80'
    if '/commons' in area_path or '/service' in area_path or '/library' in area_path: return '#ffe8c2'
    if '/chapel' in area_path: return '#ffd2a0'
    if '/hydroponics' in area_path: return '#d8ffd0'
    return '#fff4e0'

# Light table: collect real station lights
lights = []  # [x, y, z, r, hex, intensity]

# Palette tables for compact mapdata.js
spr_pal = []
spr_id_map = {}
def sid(name):
    if not name: return -1
    if name not in spr_id_map:
        spr_id_map[name] = len(spr_pal)
        spr_pal.append(name)
    return spr_id_map[name]

area_pal = []
area_id_map = {}
area_stats = defaultdict(lambda: [0, 0, 0, 999, 0, 999, 0])  # cnt, sumx, sumy, minx, maxx, miny, maxy
def aid(name):
    if name not in area_id_map:
        area_id_map[name] = len(area_pal)
        area_pal.append(name)
    return area_id_map[name]

# Output arrays (flat & compact!)
# tile_type: 0=space, 1=floor, 2=wall, 3=win_full
# floors: [x, y, sprId]
# walls:  [x, y, topSprId, frontSprId, kind]
# wins:   [x, y, kindCode]  (0=N, 1=R, 2=P, 3=S, 4=T karartılmış)
# flats:  [x, y, sprId, layerOff, dirCode, alpha255]  (decals, carpets, lattice, catwalk, exposed pipes/cables, vents, holopads, blood, dirt)
# tables: [x, y, sprId, mask, skirtHexIdx]
# doors:  [x, y, sprId, isEW]
# wallm:  [x, y, sprId, dirCode, kind, onWall, yanalKayma]  (directional wall mounts: lights, cameras, apc, firealarm, intercom, signs, posters, extinguishers)
# mobs:   props ile aynı biçim; yalnız harita gezgini çizer
# props:  [x, y, sprId, yOff, scale, dirFlip, hasShadow, isGlassPane]  (upright 2.5D machines/furniture/items/panes)
floors = []
walls = []
wins = []
flats = []
tables = []
doors = []
wallm = []
props_out = []
dir_props = []
area_grid = [0] * (GW * GH)

skirt_pal = []
skirt_map = {}
def sk_id(h):
    if h not in skirt_map:
        skirt_map[h] = len(skirt_pal)
        skirt_pal.append(h)
    return skirt_map[h]

WIN_CODES = {'N': 0, 'R': 1, 'P': 2, 'S': 3, 'T': 4}
WALL_FRONT_MAP = {wk: wf for wk, (_, _, wf) in WALL_KINDS.items()}

skipped_counts = Counter()
missing_spr = Counter()

# ------------------------------------------------------------------ atmos: çalışma anındaki görünüm
AT = 'icons/obj/machines/atmospherics/'
PC = 'icons/obj/pipes_n_cables/'
_atm_cache = {}
def _yapistir(o, path, st, d=2, col=None, dx=0, dy=0):
    im = get_dmi_frame(path, st, d)
    if im is not None:
        o.alpha_composite(ImageChops.offset(tint_im(im, col), dx, dy) if (dx or dy) else tint_im(im, col))
    return im is not None

def _on(p, base):
    return parse_str(base.get('on')) in ('TRUE', '1') or '/on' in p

def comp_state(p, base, node, con):
    """update_icon_nopipes(): (dmi, state) ya da None (kendi dalında/dik makine olarak çizilir)."""
    on, l = _on(p, base), node['layer']
    o2 = 2 if l in (2, 4) else 1
    for k, stem in (('vent_pump', None), ('airlock_pump', None), ('vent_scrubber', None), ('outlet_injector', 'inje'),):
        if k in p:
            if k == 'vent_scrubber': return AT + 'unary_devices.dmi', 'scrub_on' if on else 'scrub_off'
            if k == 'outlet_injector': return AT + 'unary_devices.dmi', 'inje_on' if on else 'inje_off'
            return AT + 'unary_devices.dmi', ('vent_in' if '/siphon' in p else 'vent_out') if on else 'vent_off'
    if '/passive_vent' in p: return AT + 'unary_devices.dmi', 'passive_vent'
    if '/portables_connector' in p: return AT + 'unary_devices.dmi', 'connector'
    if '/components/binary/' in p:
        for k, stem in (('volume_pump', 'volpump'), ('temperature_pump', 'tpump'), ('temperature_gate', 'tgate'), ('pressure_valve', 'pvalve'),
                        ('passive_gate', 'passgate'), ('valve/digital', 'dvalve'), ('binary/valve', 'mvalve'), ('binary/pump', 'pump')):
            if k in p: return AT + 'binary_devices.dmi', f"{stem}_{'on' if on else 'off'}-{o2}"
        return None
    if '/trinary/filter' in p or '/trinary/mixer' in p:
        stem = 'filter' if '/filter' in p else 'mixer'
        run = _on(p, base) and len(con) == 3
        return AT + 'trinary_devices.dmi', f"{stem}_{'on' if run else 'off'}-{l if l in (1, 5) else 0}{'_f' if '/flipped' in p else ''}"
    return None

def atmos_sprite(p, pr, cx, cy, n, acik):
    """→ (sprite adı | None, katman) ya da None (genel dal çizsin). Boru yalnız zemin karosu yokken görünür."""
    con, d, l, col = ATMOS.links(cx, cy, n), n['dir'], n['layer'], n['color']
    base = resolve(p)
    layers = []                                         # (dmi, state, yön, renk, dx, dy)
    sh = (l - 3) * 5
    if '/pipe/' in p:
        if ('/hidden' in p or '/visible' not in p and '/heat_exchanging/' not in p and '/color_adapter' not in p) and not acik:
            return None, 0
        kat = 5 if '/visible' in p or n['he'] else 2
        if n['he']:
            has = lambda b: '1' if b in con else '0'
            if '/simple' in p or '/junction' in p:
                a, b = ((1, 2) if d in (1, 2) else (4, 8)) if d in (1, 2, 4, 8) else [x for x in (1, 2, 4, 8) if d & x]
                if '/junction' in p: a, b = ss13_dm.REV[d], d
                layers.append((PC + ('he-junction.dmi' if '/junction' in p else 'he-simple.dmi'), f'pipe11-{max(2, min(4, l))}', d, col, 0, 0))
            else:
                layers.append((PC + 'he-manifold.dmi', f"manifold{'4w' if '4w' in p else ''}-{max(2, min(4, l))}", d, col, 0, 0))
        elif n['all']:
            for bit, os_ in con.items():
                for o in os_:
                    layers.append((PC + 'layer_manifold_underlays.dmi', f"intact_{bit}_{o['layer']}", 2, col if o['color'] == ss13_dm.OMNI else o['color'], 0, 0))
            layers.append((PC + 'manifold.dmi', 'manifoldlayer_center', d, col, 0, 0))
        else:
            layers.append((PC + '!pipes_bitmask.dmi', ATMOS.smart_state(n, con), 2, col, 0, 0))
            if '/bridge_pipe' in p or '/color_adapter' in p:
                nm = 'bridge_center' if '/bridge_pipe' in p else 'adapter_center'
                layers.append((PC + ('bridge_pipe.dmi' if '/bridge_pipe' in p else 'color_adapter.dmi'), nm, d, col if '/bridge_pipe' in p else None, sh, -sh))
                kat = 5
    else:
        cs = comp_state(p, base, n, con)
        if cs is None:
            return None
        kat = 5
        trin = '/trinary/' in p
        # Pompa, vana ve süzgeç zemin karosunun üstünde durur: boru uçları her yerde görünür; menfezlerinki karonun altında kalır
        gizli = '/visible' not in p and any(k in p for k in ('passive_vent', 'vent_pump', 'vent_scrubber', 'outlet_injector', 'portables_connector', 'airlock_pump'))
        if acik or not gizli:
            for bit in (1, 2, 4, 8):
                if n['dirs'] & bit:
                    o = con.get(bit)
                    c = o[0]['color'] if o else ss13_dm.OMNI
                    ex = 0 if (trin or '/airlock_pump' in p) else sh
                    layers.append((PC + 'pipe_underlays.dmi', f"{'intact' if o else 'exposed'}_{bit}_{l if not ex else 3}", 2, c,
                                   ex if d in (1, 2) else 0, -ex if d in (4, 8) else 0))
        cd = 0 if (trin or '/airlock_pump' in p) else sh
        layers.append((cs[0], cs[1], d, parse_hex_color(pr.get('color') or base.get('color')), cd if d in (1, 2) else 0, -cd if d in (4, 8) else 0))
    key = tuple(layers)
    if key not in _atm_cache:
        o = Image.new('RGBA', (32, 32))
        ok = [_yapistir(o, *t) for t in layers]
        if not ok[-1]:
            missing_spr[layers[-1][:2]] += 1
        nm = f'atm{len(_atm_cache)}' if any(ok) else None
        if nm:
            add_spr(nm, o)
        _atm_cache[key] = nm
    return _atm_cache[key], kat

# ------------------------------------------------------------------ canlılar (yalnız harita gezgini çizer; filmler kendi oyuncusunu koyar)
mobs = []
def add_mob(p, pr, cx, cy):
    base = resolve(p)
    icon = parse_str(pr.get('icon') or base.get('icon'))
    state = parse_str(pr.get('icon_state') or base.get('icon_state'))
    if '/species/monkey' in p:
        icon, state = 'icons/mob/human/human.dmi', 'monkey'
    if not icon or not state:
        return
    sn = ensure_sprite(icon, state, get_dir(p, pr, base), parse_hex_color(pr.get('color') or base.get('color')), glow_mode='none', trim=True)
    if sn:
        mobs.append([cx, cy, sid(sn), 0.0, 1.0, 0, 1, 0])
    else:
        missing_spr[(icon, state)] += 1

# ------------------------------------------------------------------ duvar ekipmanının hangi duvarda olduğu
def ofset(p, pr, base):
    return (parse_num(pr.get('pixel_x') or base.get('pixel_x'), 0.0), parse_num(pr.get('pixel_y') or base.get('pixel_y'), 0.0))

def duvar_yani(p, pr, base, cx, cy):
    """Yön (`dir`) değil piksel ofseti belirler: +y kuzey, -y güney, +x doğu, -x batı duvarı. → (yan, yanal kayma)"""
    d = get_dir(p, pr, base)
    ox, oy = ofset(p, pr, base)
    if '/machinery/camera' in p:
        return d, 0
    aday = []
    if abs(oy) >= 14: aday.append((abs(oy), 1 if oy > 0 else 2))
    if abs(ox) >= 14: aday.append((abs(ox), 4 if ox > 0 else 8))
    if aday:
        def dolu(k):
            dx, dy = {1: (0, -1), 2: (0, 1), 4: (1, 0), 8: (-1, 0)}[k]
            c = (cx + dx, cy + dy)
            return c in wall_grid or c in win_grid
        aday.sort(key=lambda t: (not dolu(t[1]), -t[0], t[1] != d))
        d = aday[0][1]
    lat = ox if d in (1, 2) else -oy
    return d, round(max(-0.4, min(0.4, lat / 32.0)), 3)

for cy in range(GH):
    gy = OY + cy
    for cx in range(GW):
        gx = OX + cx
        k = full_grid.get((gx, gy))
        if not k:
            continue
        items = items_at(cx, cy)
        area_p = next((p for p, _ in items if p.startswith('/area/')), '/area/space')
        a_i = aid(area_p)
        area_grid[cy * GW + cx] = a_i
        if not area_p.startswith('/area/space'):
            st = area_stats[area_p]
            st[0] += 1; st[1] += cx; st[2] += cy
            if cx < st[3]: st[3] = cx
            if cx > st[4]: st[4] = cx
            if cy < st[5]: st[5] = cy
            if cy > st[6]: st[6] = cy

        turf_item = next(((p, pr) for p, pr in items if p.startswith('/turf/')), ('/turf/open/space/basic', {}))
        turf_p, turf_pr = turf_item
        fk = floor_kind_grid[(cx, cy)]

        # 1) WALL
        if (cx, cy) in wall_grid:
            wk = wall_grid[(cx, cy)]
            top_n = pick_wall_top(wk, cx, cy)
            front_n = WALL_FRONT_MAP.get(wk, 'wall_front')
            if 'rust' in turf_p.lower():
                front_n = 'wallRust_front'
            walls.append([cx, cy, sid(top_n), sid(front_n)])
            # still check wall-mounted objects (signs/posters/etc.) on wall tile itself
            for p, pr in items:
                if any(k in p for k in ('/structure/sign', '/machinery/light', '/machinery/power/apc', '/machinery/firealarm', '/machinery/airalarm', '/machinery/camera', '/structure/mirror', '/machinery/wall_healer', '/machinery/defibrillator_mount', '/machinery/vitals_reader', '/machinery/digital_clock', '/structure/secure_safe', '/structure/noticeboard', '/machinery/flasher', '/machinery/keycard_auth', '/machinery/incident_display', '/machinery/mining_weather_monitor', '/machinery/sparker', '/structure/fireaxecabinet', '/structure/urinal', '/machinery/shower')):
                    base = resolve(p)
                    icon = parse_str(pr.get('icon') or base.get('icon'))
                    state = parse_str(pr.get('icon_state') or base.get('icon_state'))
                    d = get_dir(p, pr, base)
                    if '/poster' in p:
                        icon, state = resolve_poster_state(p, pr, base, cx, cy)
                    if icon and state and not icon.startswith('icons/map_icons/'):
                        # Fire alarms and telescreens store their upright front art in dir=1 ('n'); other wall mounts use dir=2 ('s')
                        spr_d = 1 if ('firealarm' in p or 'telescreen' in p) else (2 if '/camera' not in p else d)
                        if '/structure/extinguisher_cabinet' in p:
                            state = 'extinguisher_default'
                        ovs = []
                        if 'firealarm' in p:
                            ovs.append((icon, 'fire_0', spr_d, None, 0))
                        elif '/machinery/power/apc' in p and 'broken' not in p:
                            state = 'apc0'
                            ovs.extend([
                                (icon, 'apcox-1', spr_d, None, 160),
                                (icon, 'apco3-2', spr_d, None, 190),
                                (icon, 'apco0-3', spr_d, None, 190),
                                (icon, 'apco1-3', spr_d, None, 190),
                                (icon, 'apco2-3', spr_d, None, 190),
                            ])
                        sn = ensure_sprite(icon, state, spr_d, parse_hex_color(pr.get('color') or base.get('color')), extra_overlays=ovs, trim=True, glow_mode='soft')
                        if sn:
                            if '/machinery/camera' in p:
                                kind = 3
                            elif p.startswith('/obj/machinery/light/small'):
                                kind = 4
                            elif p.startswith('/obj/machinery/light') and not p.startswith('/obj/machinery/light_switch'):
                                kind = 1
                            elif '/light_switch' in p:
                                kind = 2
                            else:
                                kind = 0
                            wallm.append([cx, cy, sid(sn), d, kind, 1])
            # Solid plating underneath every wall so transparent/cutaway walls never reveal raw space
            pl_sn = ensure_sprite('icons/turf/floors.dmi', 'plating', 2, glow_mode='none')
            if pl_sn:
                floors.append([cx, cy, sid(pl_sn)])
            continue

        # 2) FULL-TILE WINDOW
        is_full_win = (cx, cy) in win_grid
        if is_full_win:
            wins.append([cx, cy, WIN_CODES[win_grid[(cx, cy)]]])

        # 3) FLOOR (unless pure space with no window/door)
        has_door_on_tile = any(p.startswith('/obj/machinery/door') for p, _ in items)
        if not turf_p.startswith('/turf/open/space'):
            base_t = resolve(turf_p)
            t_icon = parse_str(turf_pr.get('icon') or base_t.get('icon'))
            t_state = parse_str(turf_pr.get('icon_state') or base_t.get('icon_state'))
            t_dir = get_dir(turf_p, turf_pr, base_t)
            t_col = parse_hex_color(turf_pr.get('color') or base_t.get('color'))
            if (cx, cy) in lava_grid:
                lvD = load_dmi('icons/turf/floors/lava.dmi')
                def has_lv(x, y): return (x, y) in lava_grid
                n, s, e, w = has_lv(cx, cy - 1), has_lv(cx, cy + 1), has_lv(cx + 1, cy), has_lv(cx - 1, cy)
                m = (1 if n else 0) | (2 if s else 0) | (4 if e else 0) | (8 if w else 0)
                if n and e and has_lv(cx + 1, cy - 1): m |= 16
                if s and e and has_lv(cx + 1, cy + 1): m |= 32
                if s and w and has_lv(cx - 1, cy + 1): m |= 64
                if n and w and has_lv(cx - 1, cy - 1): m |= 128
                lst = f'lava-{m}' if (lvD and f'lava-{m}' in lvD.states) else (f'lava-{m & 15}' if (lvD and f'lava-{m & 15}' in lvD.states) else 'lava-255')
                sn = ensure_sprite('icons/turf/floors/lava.dmi', lst, 2, glow_mode='soft')
                if not sn:
                    sn = ensure_sprite('icons/turf/floors.dmi', 'lava', 2, glow_mode='soft')
                if sn:
                    floors.append([cx, cy, sid(sn)])
                # Scatter warm orange glow lights across lava rivers so nearby basalt cliffs glow dramatically!
                if (cx + cy) % 3 == 0:
                    lights.append([cx + 0.5, cy + 0.5, 0.5, 5.2, '#ff6a1a', 0.85])
            elif (cx, cy) in carpet_grid:
                sn = pick_carpet(carpet_grid[(cx, cy)], cx, cy)
                if sn:
                    floors.append([cx, cy, sid(sn)])
            elif turf_p.startswith('/turf/open/floor/catwalk_floor'):
                if 'iron_dark' in turf_p: cw_t = 'darkiron'
                elif 'iron_white' in turf_p: cw_t = 'whiteiron'
                elif 'iron_smooth' in turf_p: cw_t = 'smoothiron'
                elif 'titanium' in turf_p: cw_t = 'titanium'
                elif '/iron' in turf_p: cw_t = 'iron'
                else: cw_t = 'maint'
                sn_below = ensure_sprite('icons/turf/floors/catwalk_plating.dmi', f'{cw_t}_below', 2, glow_mode='none') or ensure_sprite('icons/turf/floors.dmi', 'plating', 2, glow_mode='none')
                if sn_below:
                    floors.append([cx, cy, sid(sn_below)])
                sn_above = ensure_sprite('icons/turf/floors/catwalk_plating.dmi', f'{cw_t}_above', 2, glow_mode='none')
                if sn_above:
                    flats.append([cx, cy, sid(sn_above), 3, 0, 255])
            elif turf_p.startswith('/turf/open/genturf'):
                bs_opts = ('basalt', 'basalt0', 'basalt4', 'basalt6', 'basalt7', 'basalt8', 'basalt10', 'basalt11', 'basalt12')
                bst = bs_opts[((cx * 73856093) ^ (cy * 19349663)) % len(bs_opts)]
                sn = ensure_sprite('icons/turf/floors.dmi', bst, 2, glow_mode='none')
                if sn:
                    floors.append([cx, cy, sid(sn)])
            elif t_icon and t_state:
                if t_icon.endswith('smoothrocks.dmi'):
                    t_state = 'smoothrocks-0'
                sn = ensure_sprite(t_icon, t_state, t_dir, t_col, glow_mode='none')
                if sn:
                    floors.append([cx, cy, sid(sn)])
                else:
                    missing_spr[(t_icon, t_state)] += 1
                    floors.append([cx, cy, sid(ensure_sprite('icons/turf/floors.dmi', 'plating', 2, glow_mode='none'))])
        elif is_full_win or has_door_on_tile:
            pl_sn = ensure_sprite('icons/turf/floors.dmi', 'plating', 2, glow_mode='none')
            if pl_sn:
                floors.append([cx, cy, sid(pl_sn)])

        # 4) OBJECTS ON TILE
        has_table = (cx, cy) in table_grid
        has_rack = any(p.startswith('/obj/structure/rack') for p, _ in items)
        has_closed_closet = any(
            p.startswith('/obj/structure/closet/') and 'open' not in p and parse_int(pr.get('opened'), 0) != 1
            for p, pr in items
        )
        # Cables and hidden pipes are ONLY visible when there is NO floor tile on top (plating/space/chasm/lava)
        open_for_pipes = is_open_floor_for_pipes(turf_p)
        is_broken = any(p == '/obj/effect/mapping_helpers/broken_floor' for p, _ in items)
        is_burnt = any(p == '/obj/effect/mapping_helpers/burnt_floor' for p, _ in items)
        if is_broken:
            flats.append([cx, cy, sid('broken_floor'), 1, 0, 255])
        if is_burnt:
            flats.append([cx, cy, sid('burnt_floor'), 1, 0, 230])

        for ii, (p, pr) in enumerate(items):
            if p.startswith('/mob/'):
                add_mob(p, pr, cx, cy)
            if not p.startswith('/obj/'):
                continue
            # Entertainment spawners: arcade cabinets, slot machines & gambling valuables (before SKIP_PREFIXES!)
            if p == '/obj/effect/spawner/random/entertainment/arcade':
                scr = 'fighters' if ((cx + cy) % 2 == 0) else 'invaders'
                sn = ensure_sprite('icons/obj/machines/computer.dmi', 'arcade', 2, extra_overlays=[('icons/obj/machines/computer.dmi', scr, 2, None, 210)], glow_mode='none', trim=True)
                if sn:
                    props_out.append([cx, cy, sid(sn), 0.0, 1.0, 0, 1, 0])
                    lights.append([cx + 0.5, cy + 0.5, 0.75, 2.8, '#88ccff' if scr == 'invaders' else '#ff9966', 0.48])
                continue
            if p == '/obj/effect/spawner/random/entertainment/slot_machine':
                sn = ensure_sprite('icons/obj/machines/computer.dmi', 'slots', 2, extra_overlays=[('icons/obj/machines/computer.dmi', 'slots_screen', 2, None, 200)], glow_mode='none', trim=True)
                if sn:
                    props_out.append([cx, cy, sid(sn), 0.0, 1.0, 0, 1, 0])
                    lights.append([cx + 0.5, cy + 0.5, 0.75, 2.6, '#ffd27a', 0.45])
                continue
            if p == '/obj/effect/spawner/random/entertainment/gambling':
                cst = ('pokerchip-25', 'pokerchip-100', 'pokerchip-10', 'pokerchip-50')[(cx + cy) % 4]
                sn = ensure_sprite('icons/obj/gambling.dmi', cst, 2, glow_mode='none', trim=True)
                if sn:
                    props_out.append([cx, cy, sid(sn), 0.516 if has_table else 0.02, 0.62, 0, 0, 0, 0, 0, 1 if has_table else 0])
                continue
            # Full-tile window spawner / fulltile window already emitted in wins
            if p.startswith('/obj/effect/spawner/structure/window') or (p.startswith('/obj/structure/window/') and 'fulltile' in p):
                continue
            if any(p.startswith(sp) for sp in SKIP_PREFIXES):
                skipped_counts[p.split('/')[2]] += 1
                continue
            # Table emitted cleanly with auto-tiling below
            if is_smooth_table(p):
                continue

            # Cables: ONLY render when NO floor tile on top, and auto-connect to neighboring cables/power nodes!
            if p.startswith('/obj/structure/cable'):
                if not open_for_pipes:
                    continue
                lp = 'l3' if 'layer3' in p else ('l1' if 'layer1' in p else 'l2')
                col = parse_hex_color(pr.get('color') or resolve(p).get('color')) or '#ffff00'
                dirs = []
                for bit, dx, dy in ((1, 0, -1), (2, 0, 1), (4, 1, 0), (8, -1, 0)):
                    nb = (cx + dx, cy + dy)
                    if any(o[0] == lp for o in cable_grid.get(nb, ())):     # yalnız aynı katmandaki kabloya
                        dirs.append(str(bit))
                st = f'{lp}-{"-".join(dirs)}' if dirs else f'{lp}-noconnection'
                if len(dirs) > 1 and any(q.startswith('/obj/machinery/power/') or q.startswith('/obj/structure/grille') for q, _ in items):
                    st += '-node'
                sn = ensure_sprite('icons/obj/pipes_n_cables/layer_cable.dmi', st, 2, col, glow_mode='none')
                if not sn:
                    sn = ensure_sprite('icons/obj/pipes_n_cables/layer_cable.dmi', 'l2-1-2-4-8', 2, col, glow_mode='none')
                if sn:
                    flats.append([cx, cy, sid(sn), 2, 0, 255])
                continue

            # Atmos boruları ve parçaları: oyunun bağlantı kuralı ve çalışma anındaki sprite'lar (harita editörü okları değil)
            if (cx, cy, ii) in atmos_node:
                r = atmos_sprite(p, pr, cx, cy, atmos_node[(cx, cy, ii)], open_for_pipes)
                if r is not None:
                    if r[0]:
                        flats.append([cx, cy, sid(r[0]), r[1], 0, 255])
                    continue

            # Atık boruları: haritadaki gerçek parça ve gerçek yön
            if p.startswith('/obj/structure/disposalpipe/'):
                if not open_for_pipes:
                    continue
                base = resolve(p)
                sn = ensure_sprite(parse_str(base.get('icon')) or 'icons/obj/pipes_n_cables/disposal.dmi',
                                   parse_str(pr.get('icon_state') or base.get('icon_state')) or 'pipe', get_dir(p, pr, base), glow_mode='none')
                if sn:
                    flats.append([cx, cy, sid(sn), 5 if 'trunk' in p else 2, 0, 255])
                continue

            # Conveyors: always flat on floor, replace editor preview arrow states with real in-game belt sprites!
            if p.startswith('/obj/machinery/conveyor'):
                base = resolve(p)
                icon = parse_str(pr.get('icon') or base.get('icon'))
                state = parse_str(pr.get('icon_state') or base.get('icon_state'))
                d = get_dir(p, pr, base)
                if state == 'conveyor_map_inverted':
                    state = 'conveyor0-flipped'
                elif state == 'conveyor_map':
                    state = 'conveyor0'
                elif 'conveyor_switch' in p:
                    state = 'switch-off'
                if icon and state and not icon.startswith('icons/map_icons/'):
                    sn = ensure_sprite(icon, state, d, glow_mode='none')
                    if sn:
                        flats.append([cx, cy, sid(sn), 5, 0, 255])
                continue

            # Plumbing ducts: hide under floor tiles (exact SS13 behavior); auto-connect exposed ducts on plating!
            if p.startswith('/obj/machinery/duct'):
                if not open_for_pipes:
                    continue
                parts = []
                for lbl, dx, dy in (('n', 0, -1), ('s', 0, 1), ('e', 1, 0), ('w', -1, 0)):
                    if (cx + dx, cy + dy) in duct_grid:
                        parts.append(lbl)
                st = 'nduct_' + '_'.join(parts) if parts else 'nduct'
                dD = load_dmi('icons/obj/pipes_n_cables/hydrochem/fluid_ducts.dmi')
                if not dD or st not in dD.states:
                    st = 'nduct'
                sn = ensure_sprite('icons/obj/pipes_n_cables/hydrochem/fluid_ducts.dmi', st, 2, glow_mode='none')
                if sn:
                    flats.append([cx, cy, sid(sn), 2, 0, 235])
                continue

            # Lattice & catwalk: exact 8-bit neighbor auto-connection (same smoothing as SS13!)
            if p.startswith('/obj/structure/lattice/catwalk'):
                def has_cw(x, y):
                    return (x, y) in catwalk_grid or (x, y) in wall_grid or floor_kind_grid.get((x, y)) in ('floor', 'plating', 'glass')
                n, s, e, w = has_cw(cx, cy - 1), has_cw(cx, cy + 1), has_cw(cx + 1, cy), has_cw(cx - 1, cy)
                m = (1 if n else 0) | (2 if s else 0) | (4 if e else 0) | (8 if w else 0)
                if n and e and has_cw(cx + 1, cy - 1): m |= 16
                if s and e and has_cw(cx + 1, cy + 1): m |= 32
                if s and w and has_cw(cx - 1, cy + 1): m |= 64
                if n and w and has_cw(cx - 1, cy - 1): m |= 128
                cD = load_dmi('icons/obj/smooth_structures/catwalk.dmi')
                st = f'catwalk-{m}' if (cD and f'catwalk-{m}' in cD.states) else (f'catwalk-{m & 15}' if (cD and f'catwalk-{m & 15}' in cD.states) else 'catwalk-0')
                sn = ensure_sprite('icons/obj/smooth_structures/catwalk.dmi', st, 2, glow_mode='none')
                if sn:
                    flats.append([cx, cy, sid(sn), 0, 0, 255])
                continue
            if p.startswith('/obj/structure/lattice'):
                def has_lt(x, y):
                    return (x, y) in lattice_grid or (x, y) in catwalk_grid or (x, y) in wall_grid or (x, y) in win_grid or floor_kind_grid.get((x, y)) in ('floor', 'plating', 'glass')
                n, s, e, w = has_lt(cx, cy - 1), has_lt(cx, cy + 1), has_lt(cx + 1, cy), has_lt(cx - 1, cy)
                m = (1 if n else 0) | (2 if s else 0) | (4 if e else 0) | (8 if w else 0)
                if n and e and has_lt(cx + 1, cy - 1): m |= 16
                if s and e and has_lt(cx + 1, cy + 1): m |= 32
                if s and w and has_lt(cx - 1, cy + 1): m |= 64
                if n and w and has_lt(cx - 1, cy - 1): m |= 128
                lD = load_dmi('icons/obj/smooth_structures/lattice.dmi')
                st = f'lattice-{m}' if (lD and f'lattice-{m}' in lD.states) else (f'lattice-{m & 15}' if (lD and f'lattice-{m & 15}' in lD.states) else 'lattice-0')
                sn = ensure_sprite('icons/obj/smooth_structures/lattice.dmi', st, 2, glow_mode='none')
                if sn:
                    flats.append([cx, cy, sid(sn), 0, 0, 255])
                continue

            # Grille (skip if inside a full-tile window so glass reads cleanly, show standalone grilles)
            if p.startswith('/obj/structure/grille') or p.startswith('/obj/effect/spawner/random/structure/grille'):
                if not is_full_win:
                    kirik = '/broken' in p
                    props_out.append([cx, cy, sid(ensure_sprite('icons/obj/structures.dmi', 'brokengrille', 2, glow_mode='none') if kirik else 'grille'), 0.0, 1.0, 0, 0, 0])
                continue

            # Firedoors & preopen shutters: skip closed sprite when preopen so hallways/rooms are clear
            if p.startswith('/obj/machinery/door/firedoor') or (p.startswith('/obj/machinery/door/') and 'preopen' in p):
                continue

            # Cam kapı (windoor): karonun ortasında değil, baktığı kenarda duran ince cam
            if p.startswith('/obj/machinery/door/window'):
                props_out.append([cx, cy, sid('paneDS' if '/brigdoor' in p else 'paneD'), 0.0, 1.0, 0, 0, get_dir(p, pr, resolve(p))])
                continue

            # Airlocks & poddoors & glass doors
            if p.startswith('/obj/machinery/door/'):
                base = resolve(p)
                sn, is_glass = airlock_sprite(p, pr, base)
                if sn:
                    # Orient EW (vertical doorway, faceX) when walls/windows/doors span N-S; horizontal (faceZ) when spanning E-W
                    def has_span(x, y):
                        return (x, y) in wall_grid or (x, y) in win_grid or (x, y) in door_grid
                    ns_cnt = (1 if has_span(cx, cy - 1) else 0) + (1 if has_span(cx, cy + 1) else 0)
                    ew_cnt = (1 if has_span(cx - 1, cy) else 0) + (1 if has_span(cx + 1, cy) else 0)
                    if ns_cnt > ew_cnt:
                        is_ew = 1
                    elif ew_cnt > ns_cnt:
                        is_ew = 0
                    else:
                        is_ew = 1 if get_dir(p, pr, base) in (4, 8) else 0
                    doors.append([cx, cy, sid(sn), is_ew, is_glass])
                continue

            # Floor lights -> real in-game 'floor' sprite flat on floor with bright warm lit glass center + point light
            if p.startswith('/obj/machinery/light/floor'):
                sn = ensure_sprite('icons/obj/lighting.dmi', 'floor', 2, glow_mode='floor_lamp')
                if sn:
                    flats.append([cx, cy, sid(sn), 5, 0, 255])
                lights.append([cx + 0.5, cy + 0.5, 0.4, 4.0, area_light_color(area_p), 0.55])
                continue

            # Directional lights -> real 2.5D lamp/sconce + WebGL2 point light!
            if p.startswith('/obj/machinery/light') and not p.startswith('/obj/machinery/light_switch'):
                d = get_dir(p, pr, resolve(p))
                is_small = '/small' in p
                is_dead = '/broken' in p or '/burned' in p
                ln = ('bulbOff' if is_dead else 'bulbOn') if is_small else 'lampOn'
                wallm.append([cx, cy, sid(ln), d, 4 if is_small else 1, 0])
                if not is_dead:
                    lc = area_light_color(area_p)
                    if '/red' in p: lc = '#ff4444'
                    elif '/blue' in p: lc = '#66b2ff'
                    elif '/green' in p: lc = '#66ff88'
                    elif '/cold' in p: lc = '#cfe6ff'
                    elif '/warm' in p: lc = '#ffd9a0'
                    lx, ly = cx + 0.5, cy + 0.5
                    if d == 1: ly -= 0.35                   # lamba kuzey duvarında: ışık da o duvarın dibinde
                    elif d == 2: ly += 0.35
                    elif d == 4: lx += 0.35
                    elif d == 8: lx -= 0.35
                    lights.append([round(lx, 2), round(ly, 2), 1.15, 4.2 if is_small else 6.8, lc, 0.55 if is_small else 0.92])
                continue

            # Turf decals, cleanables, broken flooring tiles & flat boss-arena stone tiles (flat!)
            if p.startswith('/obj/effect/turf_decal/') or p.startswith('/obj/effect/decal/cleanable/') or p.startswith('/obj/structure/stone_tile') or p.startswith('/obj/structure/broken_flooring'):
                base = resolve(p)
                icon = parse_str(pr.get('icon') or base.get('icon'))
                state = parse_str(pr.get('icon_state') or base.get('icon_state'))
                d = get_dir(p, pr, base)
                col = parse_hex_color(pr.get('color') or base.get('color'))
                alp = int(parse_num(pr.get('alpha') or base.get('alpha'), 255))
                if icon and state and not icon.startswith('icons/map_icons/'):
                    sn = ensure_sprite(icon, state, d, col, alpha=alp, glow_mode='none')
                    if sn:
                        flats.append([cx, cy, sid(sn), 3 if ('turf_decal' in p or 'stone_tile' in p) else 4, 0, alp])
                continue

            # Holopads, mechpads (flat!)
            if any(k in p for k in ('/holopad', '/machinery/mechpad', '/machinery/piratepad')):
                base = resolve(p)
                icon = parse_str(pr.get('icon') or base.get('icon'))
                state = parse_str(pr.get('icon_state') or base.get('icon_state'))
                sn = ensure_sprite(icon, state, get_dir(p, pr, base), parse_hex_color(pr.get('color') or base.get('color')), glow_mode='soft' if 'holopad' in p else 'none')
                if sn:
                    flats.append([cx, cy, sid(sn), 5, 0, 255])
                continue

            # Reflectors: real in-game sprite without yellow map-editor arrow!
            if p.startswith('/obj/structure/reflector'):
                d = get_dir(p, pr, resolve(p))
                ov_st = 'reflector_box' if 'box' in p else ('reflector_double' if 'double' in p else 'reflector')
                sn = ensure_sprite('icons/obj/structures.dmi', 'reflector_base', 2, extra_overlays=[('icons/obj/structures.dmi', ov_st, d, None, 0)], glow_mode='none', trim=True)
                if sn:
                    props_out.append([cx, cy, sid(sn), 0.0, 1.0, 0, 1, 0])
                continue

            # Random plants -> pick real potted plant deterministically (no red '?'!)
            if p.startswith('/obj/item/kirbyplants/random'):
                pnum = f'plant-{1 + ((cx * 7 + cy * 13) % 24):02d}'
                sn = ensure_sprite('icons/obj/fluff/flora/plants.dmi', pnum, 2, trim=True)
                if not sn:
                    sn = ensure_sprite('icons/obj/fluff/flora/plants.dmi', 'plant-01', 2, trim=True)
                if sn:
                    props_out.append([cx, cy, sid(sn), 0.0, 1.0, 0, 1, 0])
                continue

            # Wall-mounted equipment (cameras, signs, posters, mirrors, clocks, safes, medical wall devices, alarms, displays, mining monitor, etc.)
            if any(k in p for k in ('/machinery/camera', '/structure/sign', '/structure/mirror', '/machinery/power/apc', '/machinery/firealarm', '/machinery/airalarm', '/radio/intercom', '/structure/extinguisher_cabinet', '/structure/reagent_dispensers/wall', '/machinery/button', '/machinery/door_buttons', '/machinery/status_display', '/machinery/newscaster', '/machinery/requests_console', '/machinery/computer/security/telescreen', '/machinery/light_switch', '/machinery/wall_healer', '/machinery/defibrillator_mount', '/machinery/vitals_reader', '/machinery/digital_clock', '/structure/secure_safe', '/structure/noticeboard', '/machinery/flasher', '/machinery/keycard_auth', '/machinery/incident_display', '/machinery/mining_weather_monitor', '/machinery/sparker', '/structure/fireaxecabinet', '/structure/urinal', '/machinery/shower', '/structure/detectiveboard', '/structure/fish_mount', '/machinery/ticket_machine/directional')) and '/flasher/portable' not in p and not ('/structure/secure_safe' in p and has_table) and not ('/machinery/button' in p and has_table and max(map(abs, ofset(p, pr, resolve(p)))) < 14):
                base = resolve(p)
                icon = parse_str(pr.get('icon') or base.get('icon'))
                state = parse_str(pr.get('icon_state') or base.get('icon_state'))
                d, lat = duvar_yani(p, pr, base, cx, cy)
                col = parse_hex_color(pr.get('color') or base.get('color'))
                if '/poster' in p:
                    icon, state = resolve_poster_state(p, pr, base, cx, cy)
                if icon and state and not icon.startswith('icons/map_icons/'):
                    # Fire alarms and telescreens store their upright front art in dir=1 ('n'); other wall mounts use dir=2 ('s')
                    spr_d = 1 if ('firealarm' in p or 'telescreen' in p) else (2 if '/camera' not in p else d)
                    if '/structure/extinguisher_cabinet' in p:
                        state = 'extinguisher_default'
                    ovs = []
                    if 'firealarm' in p:
                        ovs.append((icon, 'fire_0', spr_d, None, 0))
                    elif '/machinery/power/apc' in p and 'broken' not in p:
                        state = 'apc0'
                        ovs.extend([
                            (icon, 'apcox-1', spr_d, None, 160),
                            (icon, 'apco3-2', spr_d, None, 190),
                            (icon, 'apco0-3', spr_d, None, 190),
                            (icon, 'apco1-3', spr_d, None, 190),
                            (icon, 'apco2-3', spr_d, None, 190),
                        ])
                    elif 'defibrillator_mount' in p:
                        ovs.append((icon, 'defib', spr_d, None, 0))
                    elif 'noticeboard' in p:
                        ovs.append((icon, 'notices_1', spr_d, None, 0))
                    # Skip tiny invisible light switches floating on open floor
                    if '/light_switch' in p and not ((cx, cy - 1) in wall_grid or (cx, cy + 1) in wall_grid or (cx + 1, cy) in wall_grid or (cx - 1, cy) in wall_grid):
                        continue
                    is_map_sign = '/structure/sign/map' in p
                    sn = ensure_sprite(icon, state, spr_d, col, extra_overlays=ovs, glow_mode='none' if is_map_sign else 'soft', trim=not is_map_sign)
                    if sn:
                        wkind = 5 if is_map_sign else (3 if '/machinery/camera' in p else (2 if '/light_switch' in p else 0))
                        wallm.append([cx, cy, sid(sn), d, wkind, 0, lat])
                continue

            # Stairs: use real 2D game sprite flat on the floor (anchored cleanly to tile!)
            if p.startswith('/obj/structure/fake_stairs'):
                base = resolve(p)
                icon = parse_str(pr.get('icon') or base.get('icon'))
                state = parse_str(pr.get('icon_state') or base.get('icon_state'))
                d = get_dir(p, pr, base)
                if icon and state and not icon.startswith('icons/map_icons/'):
                    sn = ensure_sprite(icon, state, d, parse_hex_color(pr.get('color') or base.get('color')), glow_mode='none')
                    if sn:
                        flats.append([cx, cy, sid(sn), 3, 0, 255])
                continue
            # 3D Railings (emitted as clean procedural 3D geometry in viewer.js!)
            if p.startswith('/obj/structure/railing'):
                d = get_dir(p, pr, resolve(p))
                rk = 5 if 'corner' in p else 4
                props_out.append([cx, cy, sid('whitepx'), 0.0, 1.0, 0, 0, 0, 0, 0, 0, rk, d])
                continue

            # Bookcases: populate empty/random bookshelves with fake books (book-2..book-5) so libraries look full!
            if p.startswith('/obj/structure/bookcase'):
                bst = ('book-5', 'book-4', 'book-3', 'book-5', 'book-4', 'book-2')[(cx * 7 + cy * 13) % 6]
                sn = ensure_sprite('icons/obj/service/library.dmi', bst, 2, glow_mode='none', trim=True)
                if sn:
                    props_out.append([cx, cy, sid(sn), 0.0, 1.0, 0, 1, 0])
                continue

            # Directional thin glass windows (crisp 2.5D vertical edge panes!)
            if p.startswith('/obj/structure/window/'):
                base = resolve(p)
                d = get_dir(p, pr, base)
                pane = 'paneP' if 'plasma' in p else ('paneT' if 'tinted' in p else ('paneR' if 'reinforced' in p else 'paneN'))
                props_out.append([cx, cy, sid(pane), 0.0, 1.0, 0, 0, d])
                continue

            # Supermatter crystal -> big glowing centerpiece!
            if '/supermatter_crystal' in p:
                sn = ensure_sprite('icons/obj/machines/engine/supermatter.dmi', 'sm', 2, extra_overlays=[('icons/obj/machines/engine/supermatter.dmi', 'sm-emissive', 2, None, 140)], glow_mode='none', trim=True)
                if sn:
                    props_out.append([cx, cy, sid(sn), 0.0, 1.45, 0, 1, 0])
                    lights.append([cx + 0.5, cy + 0.5, 1.2, 11.0, '#ffbf48', 1.6])
                continue

            # Solar panels -> clean flat/angled
            if p == '/obj/machinery/power/solar':
                sn = ensure_sprite('icons/obj/machines/solar.dmi', 'sp_base', 2, extra_overlays=[('icons/obj/machines/solar.dmi', 'solar_panel_glass_edge', 2, None, 0), ('icons/obj/machines/solar.dmi', 'solar_panel_glass', 2, None, 0)], glow_mode='none')
                if sn:
                    flats.append([cx, cy, sid(sn), 5, 0, 255])
                continue

            # Atmospheric canisters: authentic in-game layered canisters.dmi matching canister.dm greyscale configs
            if p.startswith('/obj/machinery/portable_atmospherics/canister'):
                if 'oxygen' in p: cname, cmain, cstr, csty = 'oxygen', '#2786e5', '#e8fefe', 'stripe'
                elif 'plasma' in p: cname, cmain, cstr, csty = 'plasma', '#f62800', '#000000', 'hazard'
                elif 'nitrogen' in p: cname, cmain, cstr, csty = 'nitrogen', '#e9ff5c', '#f4fce8', 'double_stripe'
                elif 'nitrous' in p: cname, cmain, cstr, csty = 'nitrous', '#c63e3b', '#f7d5d3', 'double_stripe'
                elif 'carbon' in p: cname, cmain, cstr, csty = 'co2', '#4e4c48', '#eaeaea', 'double_stripe'
                elif 'water_vapor' in p: cname, cmain, cstr, csty = 'water', '#4c4e4d', '#f7d5d3', 'double_stripe'
                elif 'anesthetic' in p: cname, cmain, cstr, csty = 'anes', '#9fba6c', '#3d4680', 'double_stripe'
                elif 'air' in p: cname, cmain, cstr, csty = 'air', '#c6c0b5', None, 'default'
                else: cname, cmain, cstr, csty = 'empty', '#6b6b80', None, 'default'
                sn = build_canister_sprite(cname, cmain, cstr, style=csty, stationary=False)
                props_out.append([cx, cy, sid(sn), 0.0, 1.05, 0, 1, 0])
                continue

            # Atmospheric meters & thermomachines (NO body tint on coolers/heaters — keep clean white/grey machine body!)
            if p.startswith('/obj/machinery/meter'):
                sn = ensure_sprite('icons/obj/pipes_n_cables/meter.dmi', 'meter_base', 2, extra_overlays=[('icons/obj/pipes_n_cables/meter.dmi', 'pressure1_2', 2, None, 100)], trim=False)
                if sn:
                    flats.append([cx, cy, sid(sn), 5, 0, 255])
                continue
            if p.startswith('/obj/machinery/atmospherics/components/unary/thermomachine'):
                em_col = '#ff7744' if 'heater' in p else '#55bbff'
                sn = ensure_sprite('icons/obj/machines/atmospherics/thermomachine.dmi', 'thermo_base', get_dir(p, pr, resolve(p)), None, extra_overlays=[('icons/obj/machines/atmospherics/thermomachine.dmi', 'thermo-emissive', 2, em_col, 190)], trim=True)
                if sn:
                    props_out.append([cx, cy, sid(sn), 0.0, 1.05, 0, 1, 0])
                continue
            if p.startswith('/obj/machinery/atmospherics/components/tank'):
                if 'oxygen' in p: tname, tmain = 'oxygen', '#2786e5'
                elif 'plasma' in p: tname, tmain = 'plasma', '#f62800'
                elif 'air' in p: tname, tmain = 'air', '#b6babf'
                else: tname, tmain = 'empty', '#98a0a8'
                sn = build_canister_sprite(tname, tmain, None, style='default', stationary=True)
                props_out.append([cx, cy, sid(sn), 0.0, 1.08, 0, 1, 0])
                continue

            # Power terminals sit flat on the floor beneath/beside SMES units as part of the tile
            if p.startswith('/obj/machinery/power/terminal'):
                base = resolve(p)
                icon = parse_str(pr.get('icon') or base.get('icon')) or 'icons/obj/pipes_n_cables/structures.dmi'
                state = parse_str(pr.get('icon_state') or base.get('icon_state')) or 'term'
                d = get_dir(p, pr, base)
                sn = ensure_sprite(icon, state, d, glow_mode='none')
                if sn:
                    flats.append([cx, cy, sid(sn), 4, 0, 255])
                continue

            # Everything else: computers, vending machines, closets, racks, chairs, beds, crates, plants, hydroponics, items, etc.!
            base = resolve(p)
            icon = parse_str(pr.get('icon') or base.get('icon'))
            state = parse_str(pr.get('icon_state') or base.get('icon_state'))
            # `icons/map_icons/` GAGS eşyanın oyundaki boyanmış hâlidir (tornavida, tulum, bere…): doğrudan kullanılır
            if not icon or not state:
                continue
            d = get_dir(p, pr, base)
            col = parse_hex_color(pr.get('color') or base.get('color'))
            ovs = []
            glow_ovs = []
            gm = 'none'
            emit_light = None
            box_kind = 0

            # Computers: add glowing screen + keyboard!
            if p.startswith('/obj/machinery/computer/'):
                scr = parse_str(pr.get('icon_screen') or base.get('icon_screen'))
                kbd = parse_str(pr.get('icon_keyboard') or base.get('icon_keyboard'))
                if scr:
                    ovs.append((icon, scr, d, None, 220))
                if kbd:
                    ovs.append((icon, kbd, d, None, 110))
                emit_light = (2.6, '#8ac6ff', 0.45)

            # Vending machines: keep real PsychonautStationMy front art; light_mask ONLY feeds glow channel!
            elif p.startswith('/obj/machinery/vending/'):
                D = load_dmi(icon)
                d = 2
                lm = parse_str(base.get('light_mask')) or (f'{state}-light-mask' if D and f'{state}-light-mask' in D.states else None)
                if lm and D and lm in D.states:
                    glow_ovs.append((icon, lm, 2, 115))
                else:
                    gm = 'soft'
                emit_light = (2.4, '#ffd0a0', 0.4)
                box_kind = 2

            # Smartfridges: compose real PsychonautStationMy base + contents + glass + powered + glow-only light-mask!
            elif p.startswith('/obj/machinery/smartfridge'):
                D = load_dmi(icon)
                d = 2
                if '/drying' in p:
                    state = 'dehydrator'
                    for ov_st, ov_g in (('dehydrator-contents-1', 0), ('dehydrator-glass', 0), ('dehydrator-on', 130)):
                        if D and ov_st in D.states:
                            ovs.append((icon, ov_st, 2, None, ov_g))
                    if D and 'dehydrator-on' in D.states:
                        glow_ovs.append((icon, 'dehydrator-on', 2, 115))
                else:
                    state = 'smartfridge'
                    if '/chemistry/virology' in p: sf_ov = 'viro'
                    elif '/chemistry' in p: sf_ov = 'chem'
                    elif '/drinks' in p: sf_ov = 'drink'
                    elif '/food' in p: sf_ov = 'food'
                    elif '/organ' in p: sf_ov = 'organ'
                    elif '/petri' in p: sf_ov = 'petri'
                    elif '/extract' in p: sf_ov = 'slime'
                    else: sf_ov = 'plant'
                    if D and f'smartfridge-{sf_ov}-3' in D.states:
                        ovs.append((icon, f'smartfridge-{sf_ov}-3', 2, None, 0))
                    if D and 'smartfridge-glass' in D.states:
                        ovs.append((icon, 'smartfridge-glass', 2, None, 0))
                    if D and 'smartfridge-powered' in D.states:
                        ovs.append((icon, 'smartfridge-powered', 2, None, 150))
                    if D and 'smartfridge-light-mask' in D.states:
                        glow_ovs.append((icon, 'smartfridge-light-mask', 2, 95))
                emit_light = (2.4, '#b8e8ff', 0.36)
                box_kind = 2

            # Closets, lockers & suit storage units: guaranteed closed door overlay + crisp 3D metal box!
            elif p.startswith('/obj/structure/closet/') and not p.startswith('/obj/structure/closet/crate'):
                D = load_dmi(icon)
                d = 2
                d_ov = parse_str(base.get('icon_door_override')) or parse_str(base.get('icon_door'))
                if d_ov and D and f'{d_ov}_door' in D.states:
                    ovs.append((icon, f'{d_ov}_door', 2, None, 0))
                elif D and f'{state}_door' in D.states:
                    ovs.append((icon, f'{state}_door', 2, None, 0))
                elif D and f'{state}_elec_door' in D.states:
                    ovs.append((icon, f'{state}_elec_door', 2, None, 0))
                elif D and 'secure_door' in D.states and 'secure' in p:
                    ovs.append((icon, 'secure_door', 2, None, 0))
                elif D and 'generic_door' in D.states:
                    ovs.append((icon, 'generic_door', 2, None, 0))
                if 'open' not in p:
                    box_kind = 1
            elif p.startswith('/obj/machinery/suit_storage_unit'):
                d = 2
                box_kind = 0

            # Racks: 3D horizontal shelf (box_kind=6) so items sit physically on top without billboard Z-fighting!
            elif p.startswith('/obj/structure/rack'):
                box_kind = 6
                gm = 'none'

            # Beds: add grey/white sheet!
            elif p.startswith('/obj/structure/bed') and 'roller' not in p:
                if 'sheet' not in p:
                    ovs.append(('icons/obj/bedsheets.dmi', 'sheetgrey', d, None, 0))

            # Skip loose items contained inside closed closets, lockers, or crates (wall mounts/plants already handled above)
            if has_closed_closet and p.startswith('/obj/item/'):
                continue

            # Items & tabletop machinery sitting on table vs rack vs floor (respect real pixel_x/pixel_y + flat vs upright!)
            is_item = p.startswith('/obj/item/')
            is_tabletop_mach = (has_table or has_rack) and any(kw in p for kw in (
                '/machinery/button',
                '/machinery/fax', '/machinery/recharger', '/machinery/cell_charger',
                '/machinery/microwave', '/machinery/reagentgrinder', '/machinery/processor',
                '/machinery/icecream_vat', '/laptop', '/modular_computer',
                '/computer/security/wooden_tv', '/structure/secure_safe',
            ))
            on_table_top = has_table and (is_item or is_tabletop_mach)
            on_rack_top = (not has_table) and has_rack and (is_item or is_tabletop_mach)
            # Mobilya ve makinede türün kendi ofseti de sayılır (lavabo ±14 px); 32 px'den geniş sprite ofsetiyle birlikte ortalanır
            px_raw, py_raw = ofset(p, pr, {} if is_item else base)
            genis = (load_dmi(icon).w if load_dmi(icon) else 32) - 32
            if genis > 0 and not is_item:
                px_raw += genis / 2.0
            lim = 0.34 if genis <= 0 or is_item else 1.5
            px_off = max(-lim, min(lim, px_raw / 32.0))
            py_off = max(-0.28, min(0.28, -py_raw / 32.0))
            FLAT_ITEM_KW = (
                '/paper', '/folder', '/book', '/clipboard', '/pen', '/stamp', '/disk', '/card',
                '/handcuffs', '/restraints', '/coin', '/stack/', '/kitchen/rollingpin', '/tray',
                '/plate', '/utensil', '/fork', '/spoon', '/spork', '/ladle', '/knife', '/tool/', '/wirecutter', '/wrench', '/screwdriver',
                '/crowbar', '/weldingtool', '/multitool', '/reagent_containers/food', '/clothing/head/collectable',
                '/poster', '/blueprint', '/map', '/towel', '/bedsheet', '/id/', '/pda', '/analyzer',
                '/scalpel', '/hemostat', '/retractor', '/circular_saw', '/bone_gel', '/cautery',
                '/bone_setter', '/surgical', '/gauze', '/ointment', '/brute', '/burn', '/bandaid',
            )
            is_flat_item = 1 if ('/machinery/button' in p) or (is_item and (has_table or has_rack) and any(kw in p for kw in FLAT_ITEM_KW)) else 0
            if box_kind == 6:
                y_off = 0.36
            elif on_rack_top:
                y_off = 0.395 if is_flat_item else 0.385
            elif is_flat_item:
                y_off = 0.516
            elif on_table_top:
                y_off = 0.506
            elif is_item:
                y_off = 0.02
            else:
                y_off = 0.0
            scale = 0.62 if is_flat_item else (0.68 if is_item else (0.86 if is_tabletop_mach else (1.08 if p.startswith('/obj/machinery/vending') else 1.0)))
            has_sh = 0 if (is_item and is_flat_item) else (2 if (on_table_top or on_rack_top) else (0 if is_item else 1))
            if p.startswith('/obj/machinery/iv_drip') or p.startswith('/obj/machinery/cryo'):
                gm = 'soft'
            # Skip non-visible helper objects / random dust / etc.
            if p.startswith('/obj/effect/') and not p.startswith('/obj/effect/decal'):
                continue
            # Camera-quadrant 4-directional props: consoles & chairs always face the right direction from every orbit angle!
            is_4dir = (
                (p.startswith('/obj/machinery/computer/') and 'laptop' not in p and 'telescreen' not in p and 'wooden_tv' not in p)
                or p.startswith('/obj/structure/chair')
            ) and not is_tabletop_mach
            if is_4dir:
                def _ovs_for(dn):
                    return [(op, os_, dn, oc, og) for (op, os_, _, oc, og) in ovs]
                sn_s = ensure_sprite(icon, state, 2, col, extra_overlays=_ovs_for(2), glow_mode=gm, trim=True)
                if sn_s:
                    sn_n = ensure_sprite(icon, state, 1, col, extra_overlays=_ovs_for(1), glow_mode=gm, trim=True) or sn_s
                    sn_e = ensure_sprite(icon, state, 4, col, extra_overlays=_ovs_for(4), glow_mode=gm, trim=True) or sn_s
                    sn_w = ensure_sprite(icon, state, 8, col, extra_overlays=_ovs_for(8), glow_mode=gm, trim=True) or sn_s
                    pd = d if d in (1, 2, 4, 8) else 2
                    dir_props.append([cx, cy, sid(sn_s), sid(sn_n), sid(sn_e), sid(sn_w), pd, round(y_off, 3), round(scale, 2), has_sh, round(px_off, 3), round(py_off, 3)])
                    if emit_light:
                        lights.append([cx + 0.5, cy + 0.5, 0.75, emit_light[0], emit_light[1], emit_light[2]])
                else:
                    missing_spr[(icon, state)] += 1
                continue
            sn = ensure_sprite(icon, state, d, col, extra_overlays=ovs, glow_mode=gm, trim=True, glow_overlays=glow_ovs)
            if sn:
                box_d = get_dir(p, pr, base) if box_kind else 0
                props_out.append([cx, cy, sid(sn), round(y_off, 3), round(scale, 2), 0, has_sh, 0, round(px_off, 3), round(py_off, 3), is_flat_item, box_kind, box_d])
                if emit_light:
                    lights.append([cx + 0.5, cy + 0.5, 0.75, emit_light[0], emit_light[1], emit_light[2]])
            else:
                missing_spr[(icon, state)] += 1

        # 5) Auto-tiled TABLE on this tile
        if has_table:
            _, _, tk, sk_hex = table_grid[(cx, cy)]
            def is_t(x, y): return (x, y) in table_grid
            m = (1 if is_t(cx, cy - 1) else 0) | (2 if is_t(cx, cy + 1) else 0) | (4 if is_t(cx + 1, cy) else 0) | (8 if is_t(cx - 1, cy) else 0)
            sn = f'{tk}_{m}' if f'{tk}_{m}' in TABLE_CACHE else (f'{tk}_0' if f'{tk}_0' in TABLE_CACHE else 'tb_iron_0')
            tables.append([cx, cy, sid(sn), m, sk_id(sk_hex)])

# Deduplicate lights that are nearly identical position to keep lighting crisp & fast
print(f'   Raw counts: floors={len(floors)}, walls={len(walls)}, wins={len(wins)}, flats={len(flats)}, tables={len(tables)}, doors={len(doors)}, wallm={len(wallm)}, props={len(props_out)}, lights={len(lights)}')
print(f'   Total unique sprites extracted: {len(SPR_OUT)} (palette refs: {len(spr_pal)})')
if missing_spr:
    print(f'   Missing sprites (top 15 of {len(missing_spr)}):')
    for (ic, st), cnt in missing_spr.most_common(15):
        print(f'     {cnt:4d} {ic} :: {st}')

# ------------------------------------------------------------------ pack sprite atlas
print('4) Packing sprite atlas PNG...')
FORCE_PACK = {
    'winFrame', 'winFrameR', 'winFrameP', 'winFrameS',
    'glass', 'glassR', 'glassP', 'glassS', 'glassT',
    'paneN', 'paneR', 'paneP', 'paneT', 'paneD', 'paneDS',
    'blob', 'whitepx', 'cabSide', 'cabTop', 'cabBack',
}
used_names = set(spr_pal) | FORCE_PACK
items_to_pack = [(n, SPR_OUT[n][0], SPR_OUT[n][1]) for n in sorted(used_names) if n in SPR_OUT]
AW = 2048
PAD = 1
x = y = rh = 0
pos = {}
for n, im, g in sorted(items_to_pack, key=lambda t: (-t[1].height, -t[1].width)):
    w, h = im.width, im.height
    if x + w + PAD > AW:
        x = 0
        y += rh + PAD
        rh = 0
    pos[n] = [x, y, w, h]
    x += w + PAD
    rh = max(rh, h)
AH = y + rh + 1
# Round height up to multiple of 16 for GPU friendliness
AH = ((AH + 15) // 16) * 16
atlas = Image.new('RGBA', (AW, AH))
glow_atlas = Image.new('L', (AW, AH))
for n, im, g in items_to_pack:
    px, py, w, h = pos[n]
    atlas.paste(im, (px, py))
    glow_atlas.paste(g, (px, py))

def to_data_url(im, **kw):
    b = io.BytesIO()
    im.save(b, 'PNG', optimize=True, **kw)
    return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()

# Space parallax (same as joseph-warton!)
par_dmi = 'icons/effects/parallax.dmi'
par = {}
for n in ('layer1', 'layer2', 'layer3', 'planet'):
    pim = get_dmi_frame(par_dmi, n)
    if pim:
        par[n] = to_data_url(pim.quantize(64, method=Image.Quantize.FASTOCTREE))

sheet_url = to_data_url(atlas)
glow_url = to_data_url(glow_atlas)
print(f'   Atlas size: {AW}x{AH} ({len(items_to_pack)} sprites), sheet PNG ~{len(sheet_url)//1024} KB, glow PNG ~{len(glow_url)//1024} KB')

# Write src/metastation/assets.js
assets_path = os.path.join(OUT_DIR, 'assets.js')
with open(assets_path, 'w', encoding='utf-8') as f:
    f.write('const ASSETS = ')
    json.dump(dict(sheet=sheet_url, glow=glow_url, pos=pos, par=par, w=AW, h=AH), f, separators=(',', ':'))
    f.write(';\n')

# Build clean area landmarks dictionary for navigation & episode reuse
landmarks = {}
for ap, st in sorted(area_stats.items()):
    cnt, sx, sy, x0, x1, y0, y1 = st
    if cnt < 4:
        continue
    landmarks[ap] = dict(
        count=cnt,
        cx=round(sx / cnt, 1),
        cy=round(sy / cnt, 1),
        box=[x0, y0, x1, y1],
    )

# Write src/metastation/mapdata.js
mapdata_path = os.path.join(OUT_DIR, 'mapdata.js')
meta = dict(
    name=MAP_NAME,
    source='SadSeal5/PsychonautStationMy',
    dmm=DMM_REL,
    w=GW, h=GH, ox=OX, oy=OY,
    spr=spr_pal,
    areas=area_pal,
    skirts=skirt_pal,
    areaGrid=area_grid,
    landmarks=landmarks,
    floors=floors,
    walls=walls,
    wins=wins,
    flats=flats,
    tables=tables,
    doors=doors,
    wallm=wallm,
    props=props_out,
    mobs=mobs,
    dirProps=dir_props,
    lights=lights,
)
with open(mapdata_path, 'w', encoding='utf-8') as f:
    f.write('const META = ')
    json.dump(meta, f, separators=(',', ':'))
    f.write(';\n')
    f.write('''META.getAreaAt = (x, y) => (x < 0 || y < 0 || x >= META.w || y >= META.h) ? '/area/space' : META.areas[META.areaGrid[y * META.w + x]];
META.getRegion = (x0, y0, x1, y1) => {
  const inB = (a) => a[0] >= x0 && a[0] <= x1 && a[1] >= y0 && a[1] <= y1;
  return {
    w: x1 - x0 + 1, h: y1 - y0 + 1, x0, y0,
    floors: META.floors.filter(inB), walls: META.walls.filter(inB),
    wins: META.wins.filter(inB), flats: META.flats.filter(inB),
    tables: META.tables.filter(inB), doors: META.doors.filter(inB),
    wallm: META.wallm.filter(inB), props: META.props.filter(inB),
    lights: META.lights.filter(inB),
  };
};
META.getArea = (prefix) => {
  const hits = Object.entries(META.landmarks).filter(([k]) => k.startsWith(prefix));
  if (!hits.length) return null;
  const x0 = Math.min(...hits.map(([, v]) => v.box[0]));
  const y0 = Math.min(...hits.map(([, v]) => v.box[1]));
  const x1 = Math.max(...hits.map(([, v]) => v.box[2]));
  const y1 = Math.max(...hits.map(([, v]) => v.box[3]));
  return META.getRegion(x0 - 1, y0 - 1, x1 + 1, y1 + 1);
};
''')

print(f'   Saved {assets_path} ({os.path.getsize(assets_path)//1024} KB)')
print(f'   Saved {mapdata_path} ({os.path.getsize(mapdata_path)//1024} KB)')
print('DONE!')
