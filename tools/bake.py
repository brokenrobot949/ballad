"""Bakes assets/img/layers.png (32 px cells, 24 across) and data/layers.js: every piece of clothing, hair and body the paper figures are
pasted together from. It finds what to bake by reading the names in data/peoples.js, data/classes.js, data/paths.js, data/chapter3.js and data/shore.js.
Dev only.  python tools/bake.py "<Dungeon Crawl Stone Soup Full>"      (needs Pillow)"""
import sys, os, re, json
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sticker import deshadow
ROOT = sys.argv[1]; GAME = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); COLS = 24
K, W = (0, 0, 0, 255), (255, 255, 255, 255)
def dots(black, white):
    im = Image.new('RGBA', (32, 32))
    for x, y in black: im.putpixel((x, y), K)
    for x, y in white: im.putpixel((x, y), W)
    return im
both = lambda pts: pts + [(31 - x, y) for x, y in pts]
OWN = {      # little things the tiles don't have. White takes the skin color.
    'own/ears': dots(both([(12, 3), (11, 2), (10, 1), (9, 2), (10, 3), (11, 5), (12, 6), (10, 4)]), both([(12, 5), (12, 4), (11, 4), (11, 3), (10, 2)])),
    'own/ears-small': dots(both([(12, 3), (11, 4), (11, 5), (12, 6)]), both([(12, 4), (12, 5)])),
    'own/tusks': dots([], [(14, 7), (17, 7), (14, 6), (17, 6)]),
    'own/horns': None, 'own/snuffer': None,
}
def horns():
    im = Image.new('RGBA', (32, 32))
    for x, y in both([(12, 1), (13, 2), (12, 3), (11, 3), (10, 2), (9, 1), (9, 0), (11, 0)]): im.putpixel((x, y), K)
    for x, y in both([(12, 2), (11, 2)]): im.putpixel((x, y), (186, 160, 122, 255))
    for x, y in both([(11, 1), (10, 1), (10, 0)]): im.putpixel((x, y), (240, 224, 188, 255))
    return im
OWN['own/horns'] = horns()
def snuffer():        # a candle snuffer on a long pole, for the Snuffer
    im = Image.new('RGBA', (32, 32)); wood, dark, brass, lit = (122, 84, 48, 255), (70, 46, 26, 255), (190, 146, 62, 255), (244, 214, 130, 255)
    for y in range(3, 31): im.putpixel((24, y), K); im.putpixel((25, y), wood if y % 5 else dark); im.putpixel((26, y), K)
    for x in range(25, 30): im.putpixel((x, 1), K); im.putpixel((x, 2), brass)
    im.putpixel((29, 3), brass)
    for y, r in ((4, 1), (5, 1), (6, 2), (7, 2), (8, 2)):
        for x in range(29 - r, min(32, 30 + r)): im.putpixel((x, y), lit if x == 29 - r else brass)
    for x in range(27, 32): im.putpixel((x, 9), K)
    return im
OWN['own/snuffer'] = snuffer()
def draw(rows, x0, y0, ink):       # a small picture, a letter for each color
    im = Image.new('RGBA', (32, 32))
    for y, row in enumerate(rows):
        for x, c in enumerate(row):
            if c in ink: im.putpixel((x0 + x, y0 + y), ink[c] + (255,))
    return im
INK = {'k': (0, 0, 0), 'w': (244, 240, 226), 's': (205, 210, 220), 'g': (130, 136, 150), 'y': (246, 200, 70), 'o': (196, 140, 40), 'r': (200, 52, 44), 'd': (140, 30, 30), 'b': (122, 84, 48), 'f': (255, 217, 189), 'v': (74, 140, 60)}
OWN['own/banner'] = draw(['kk' + ' ' * 9, 'kbkkkkkkkk ', 'kbkrrryrrrk', 'kbkrryyyrrk', 'kbkrrryrrrk', 'kbkrdrrrdk ', 'kbkdkkdkk  ', 'kbkk kk    '] + ['kbk'] * 22, 1, 0, INK)
OWN['own/quill'] = draw(['       kkk', '     kkwwk', '    kwwwsk', '   kwwwsk ', '   kwwsk  ', '  kwwssk  ', '  kwssk   ', '  kssk    ', '  kgk     ', ' kgk      ', ' kgk      ', ' kk       '][::1], 1, 4, INK).transpose(Image.Transpose.FLIP_LEFT_RIGHT).transform((32, 32), Image.Transform.AFFINE, (1, 0, 20, 0, 1, 0))
OWN['own/scissors'] = draw([' kk     kk '] + ['kwsk   kwsk'] * 5 + [' kwsk  kwsk', ' kwsk kwsk ', ' kwsk kwsk ', '  kwskkwsk ', '  kwskwsk  ', '  kwswwsk  ', '   kwgsk   ', '   kwgsk   ', '    kwsk   ', '   kgskgk  ', '  kgkkkkgk ', ' kgk   kgk ', ' kgk   kgk ', ' kgk   kgk ', '  kgk kgk  ', '   kk  kk  '], 20, 3, INK)
OWN['own/eyes'] = draw(['w  w'], 14, 7, {'w': (232, 228, 255)})
OWN['own/daisies'] = draw([' w         w ', 'wywv     vwyw', ' w  w v w  w ', '   wywvwyw   ', '    w   w    '], 9, 12, INK)
OWN['own/dog-crown'] = draw(['k k k k', 'ykyky k', 'kyyyyyk', ' kkkkk '], 3, 4, INK)
OWN['own/mitten'] = draw([' kkk', 'krrk', 'krrk', ' kk '], 9, 15, INK)
OWN['own/chin'] = draw(['k    k', 'kffffk', 'kffffk', ' kkkk '], 13, 8, INK)
OWN['own/lute'] = draw(['       kkk', '      kyok', '      kok ', '     kbk  ', '    kbk   ', '  kkkbk   ', ' koookk   ', 'kooyooook ', 'kookkoook ', 'kookkoook ', 'kooooook  ', ' koyyook  ', '  kkkkk   '], 20, 7, INK)
OWN['own/bow-tie'] = draw(['kk   kk', 'kwk kwk', 'kwwkwwk', 'kwk kwk', 'kk   kk'], 11, 10, INK)
OWN['own/saucepan'] = draw(['  kkkk  ', ' kssssk ', 'kswssggk', 'kssbbsgk', 'kssbbsgk', 'ksssssgk', ' kggggk ', '  kkkk  '], 18, 13, INK)
OWN['own/spectacles'] = draw(['kkkkkk', 'kvkkvk', ' k  k '], 13, 5, {'k': (0, 0, 0), 'v': (70, 60, 110)})
OWN['own/muffler'] = draw(['krrrrk', 'krdrrk', ' kkrk ', '  krk ', '  kdk ', '   k  '], 13, 8, {'k': (0, 0, 0), 'r': (150, 90, 170), 'd': (104, 56, 124)})
OWN['own/ladle'] = draw(['   kk', '  ksk', '  ksk', '  ksk', '  ksk', '  ksk', '  ksk', '  ksk', '  ksk', 'kkksk', 'kgssk', 'kggk ', ' kk  '][::-1], 1, 5, INK)
OWN['own/moon'] = draw([' yy ', 'y   ', 'y   ', ' yy '], 14, 0, {'y': (238, 226, 160)})
OWN['own/crown-moon'] = draw(['k      k', 'yk    ky', 'wyk  kyw', 'kwyyyywk', ' kkkkkk '], 12, 0, {'k': (0, 0, 0), 'y': (214, 206, 232), 'w': (255, 250, 214), 's': (238, 226, 160)})
# The Last Shore
OWN['own/cottage'] = draw(['          kkkkkk  kkkk  ', '       kkkoyoyokkkkrrk  ', '     kkoyoyyoyoyokkrrk  ', '   kkoyoykkkkkkoyokrrk  ', '  kyoyoykpfpfpkoyoyokk  ', ' kyoyoyokfkfkfkyoyoyoyk ', 'kyoyoyoykyfffykoyoyoyoyk', 'kkkkkkkkkkkkkkkkkkkkkkkk', ' kwwwwwwwwwwwwwwwwwwwwk ', ' kwkkkkwwkkkkkkwwkkkkwk ', ' kwkyykwwkrrrrkwwkyykwk ', ' kwkyykwwkrrrrkwwkyykwk ', ' kwrvrvwwkrryrkwwrvrvwk ', ' kwwwwwwwkrrrrkwwwwwwwk ', ' kkkkkkkkkkkkkkkkkkkkkk '], 4, 0, {**INK, 'p': (236, 150, 176)})
OWN['own/boat-hat'] = draw(['           kk           ', '          krrk          ', '       kkk kv kkk       ', '      kvvvkvvkvvvk      ', '       kkkkkkkkkk       ', '     kkrrrrrrrrrrkk     ', '   kkrrrrrrrrrrrrrrkk   ', '  krrdrrrrrrrrrrrrdrrk  ', ' krrdrrrrrrrrrrrrrrdrrk ', 'krrrrrrrrrrrrrrrrrrrrrrk', 'kwwwwwwwwwwwwwwwwwwwwwwk', ' kkkkkkkkkkkkkkkkkkkkkk '], 4, 1, INK)
OWN['own/maud-eyes'] = draw([' kkkkk     kkkkk ', 'kwwwwwk   kwwwwwk', 'kwkkwwk   kwkkwwk', 'kwkkkwk   kwkkkwk', 'kwkkkwk   kwkkkwk', 'kwwwwwk   kwwwwwk', ' kkkkk     kkkkk ', '  s           s  ', ' sbs  kkkkk  sbs ', '  s  k     k  s  '], 7, 10, {'k': (30, 16, 40), 'w': (250, 246, 236), 's': (150, 214, 240), 'b': (226, 246, 252)})
OWN['own/mop'] = draw(['  kkk  ', ' kwswk ', 'kwswswk', 'kswswsk', 'kwswswk', 'kwkwkwk', 'k kbk k'] + ['  kbk  '] * 22 + ['   k   '], 2, 1, INK)
OWN['own/souwester'] = draw(['   kkkk   ', '  kyyyyk  ', ' kyywyyyk ', ' kyyyyyok ', 'kyyyyyyyok', 'koooooooookk', ' kkkkkkkkook', '         kk '], 11, 0, INK)
OWN['own/flask'] = draw([' kk ', 'ksgk', 'kgok', 'ksgk', 'kssk', ' kk '], 18, 16, INK)
OWN['own/scarf'] = draw([' kkkkkkk ', 'krryrryrk', 'kryrryrrk', ' kkkkkrrk', '     kyyk', '     krrk', '     krrk', '     kyyk', '     krrk', '     krrk', '     kyyk', '     k kk'], 11, 8, INK)
OWN['own/hull'] = draw(['          r    r          ', '          r    r          ', '          r    r          ', '          r    r          ', '          r    r          ', 'kk        r    r        kk', 'kbkkkkkkkkkkkkkkkkkkkkkkbk', 'kwwwwwwwwwwwwwwwwwwwwwwwwk', ' kvvvvvvvvvvvvvvvvvvvvvvk ', ' kvvdvvvvvvvvvvvvvvvvdvvk ', '  kvvvvvvvvvvvvvvvvvvvvk  ', '  kdvvvvvvvvvvvvvvvvvvdk  ', '   kkkkkkkkkkkkkkkkkkkk   '], 3, 10, {**INK, 'v': (62, 116, 150), 'd': (38, 78, 108)})
OWN['own/post'] = draw(['    kkkkkk    ', '   kbbbbbbk   ', '  kbbbyybbbk  ', '  kkkkkkkkkkk ', '   kddddddddk ', '    kkkkkkkk  ', '              ', '              ', '              ', '              ', '              ', '              ', '              ', '     kkkkkkk  ', '     koooook  ', '     kowwwok  ', '     kowkwok  ', '     koooook  ', '     kkkkkkk  '], 10, 0, {**INK, 'b': (58, 84, 140), 'd': (34, 50, 92), 'o': (150, 100, 60)})
names = []
for f in ('peoples', 'classes', 'paths', 'chapter3', 'shore'):
    for n in re.findall(r"'([a-z_]+/[A-Za-z0-9_/-]+)'", open(f'{GAME}/data/{f}.js', encoding='utf8').read()):
        if n not in names: names.append(n)
names.sort()
rows = (len(names) + COLS - 1) // COLS; sheet = Image.new('RGBA', (COLS * 32, rows * 32)); at = {}
for i, n in enumerate(names):
    if n in OWN: t = OWN[n]
    else:
        p = f"{ROOT}/{'' if n.startswith('monster/') else 'player/'}{n}.png"
        t = Image.open(p).convert('RGBA')
        t = deshadow(t) if n.startswith('monster/') else t
    sheet.paste(t, ((i % COLS) * 32, i // COLS * 32)); at[n] = i
os.makedirs(f'{GAME}/assets/img', exist_ok=True); sheet.save(f'{GAME}/assets/img/layers.png', optimize=True)
with open(f'{GAME}/data/layers.js', 'w', encoding='utf8', newline='\n') as f:
    f.write(f'// Made by tools/bake.py: where each layer sits on assets/img/layers.png (32 px cells, {COLS} across).\nexport const COLS = {COLS};\nexport const LAYERS = {json.dumps(at)};\n')
print(len(names), 'layers', os.path.getsize(f'{GAME}/assets/img/layers.png'), 'bytes')
