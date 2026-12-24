# Collects every icon the game names (game-icons.net, CC BY 3.0) into data/icons.js.
# python tools/icons.py <download folder>     The folder holds gi-tree.json (the icon list) and gi/ (icons already fetched).
import concurrent.futures as cf, glob, json, os, re, sys, urllib.request
DL = sys.argv[1]; HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
names = set()
for f in glob.glob(HERE + '/data/*.js') + glob.glob(HERE + '/js/**/*.js', recursive=True):
    if f.endswith('icons.js'): continue
    s = open(f, encoding='utf8').read()
    for pat in (r"icon: '([a-z0-9-]+)'", r"\bic\('([a-z0-9-]+)'", r"drawIcon\([^,]+, '([a-z0-9-]+)'"): names |= set(re.findall(pat, s))
names |= {'hearts', 'round-star', 'night-sleep'}          # used by the sparks in stage.js
tree = json.load(open(DL + '/gi-tree.json', encoding='utf8')); idx = {}
for t in tree['tree']:
    if t['path'].endswith('.svg'): idx.setdefault(os.path.basename(t['path'])[:-4], t['path'])
miss = sorted(n for n in names if n not in idx)
if miss: print('NOT FOUND:', miss)
def grow(d, k, c=(128, 128)):          # bigger, and moved to the middle: absolute points move, relative ones only stretch
    out = []
    for cmd, args in re.findall(r'([A-Za-z])([^A-Za-z]*)', d):
        v = [float(x) for x in re.findall(r'-?\d*\.?\d+', args)]; big = cmd.isupper()
        if cmd in 'aA':          # an arc: two radii, three things that don't change, and where it ends
            out.append(cmd + ' '.join(f"{x * k + ((256 - c[i % 7 - 5] * k) if big and i % 7 > 4 else 0):.1f}" if i % 7 in (0, 1, 5, 6) else f'{x:g}' for i, x in enumerate(v))); continue
        one = {'H': 0, 'V': 1}.get(cmd.upper())
        out.append(cmd + ' '.join(f"{x * k + ((256 - c[one if one is not None else i % 2] * k) if big else 0):.1f}" for i, x in enumerate(v)))
    return ''.join(out)
def get(n):
    fn = f'{DL}/gi/{n}.svg'
    if not os.path.exists(fn): open(fn, 'wb').write(urllib.request.urlopen('https://raw.githubusercontent.com/game-icons/icons/master/' + idx[n], timeout=30).read())
    ds = [d for d in re.findall(r'<path[^>]*? d="([^"]+)"', open(fn, encoding='utf8').read()) if d.replace(' ', '') != 'M00h512v512H0z']
    d = 'M36 135l220-131 220 131c0 116-165 373-220 373-55 0-220-257-220-373z' if n == 'shield' else ' '.join(ds)
    if '/badges/' in '/' + idx[n] and n != 'shield': d = grow(d, 3.3)          # those were drawn small, in the corner
    return n, re.sub(r'(\d+\.\d)\d+', r'\1', d), idx[n].split('/')[0]
with cf.ThreadPoolExecutor(12) as ex: res = list(ex.map(get, sorted(n for n in names if n in idx)))
with open(HERE + '/data/icons.js', 'w', encoding='utf8', newline='\n') as f:
    f.write('// Icons from game-icons.net (CC BY 3.0), one 512 x 512 path each. Artists are listed in CREDITS.md. Made by tools/icons.py.\nexport const ICONS = {\n')
    for n, d, a in res: f.write(f"  '{n}': '{d}',\n")
    f.write('};\n')
by = {}
for n, d, a in res: by.setdefault(a, []).append(n)
for a in sorted(by): print(a + ':', ', '.join(by[a]))
print(len(res), 'icons;', 'EMPTY: ' + str([n for n, d, a in res if not d]))
