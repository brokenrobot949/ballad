"""Bakes assets/img/layers.png (32 px cells, 24 across) and data/layers.js: every piece of clothing, hair and body the paper figures are
pasted together from. It finds what to bake by reading the names in data/peoples.js, data/classes.js, data/paths.js, data/chapter3.js, data/shore.js, data/steps.js, data/stair.js, data/crown.js and data/chapter8.js.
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
# A Thousand Steps
OWN['own/jug-ears'] = draw([' kk        kk ', 'kwwk      kwwk', 'kwfk      kfwk', 'kwwk      kwwk', ' kk        kk '], 9, 4, {'k': (0, 0, 0), 'w': (255, 255, 255), 'f': (214, 170, 160)})
GOOSE = ['   kkk         ', '  kwwwk        ', 'kkwkwwk        ', 'ooowwwk        ', 'kkkwwwk        ', '  krrrk        ', '  kryrkkkkk    ', '  krrkwwwwwkk k', '  kwkwwwwwwwwkk', ' kwwwwwwswwwwwk', ' kwwwwwsswwwwk ', ' kwwwwwwsswwwk ', '  kwwwwwwwwwk  ', '   kkwwwwwkk   ', '     koko      ', '     oook      ']
OWN['own/goose'] = draw(GOOSE, 8, 15, {**INK, 'w': (252, 252, 248), 'o': (240, 150, 40)})
GOAT = ['           kk kk', '           kokok', '            koko ', '            kwwkk', '  k         kwkwk', ' kwk       kwwwwk', ' kwwkkkkkkkwwwppk', '  kwwwwwwwwwwwkk ', '  kwwwwwwwwwwkgk ', '  kwswwwwwwwwkgk ', '  kwsswwwwwwwk k ', '  kwwssssswwk    ', '  kwkkkkkkkwk    ', '  kwk     kwk    ', '  kwk     kwk    ', '  kbk     kbk    ', '  kkk     kkk    ']
BADGER = ['      kkkkkk       ', '   kkkggggggkk     ', '  kggssssssggkkkk  ', ' kgssssssssggwwwwk ', ' kggssssssggkkkkkwk', 'kkgggssssgggwwwwwwb', ' kggggggggggkkwwkk ', '  kbbbbbbbbbbkkk   ', '  kbbk   kbbk      ', '  kkk    kkk       ']
PET = {**INK, 'w': (250, 248, 240), 's': (196, 196, 204), 'g': (120, 122, 134), 'o': (206, 170, 110), 'p': (236, 168, 160), 'b': (58, 50, 54)}
OWN['own/goat'] = draw(GOAT, 7, 15, PET); OWN['own/badger'] = draw(BADGER, 6, 22, PET)
OWN['own/goat-small'] = draw(['     kk kk', '      koko', ' k   kwwkk', 'kwkkkkwkwk', 'kwwwwwwppk', ' kwwwwwkgk', ' kwssswk k', ' kwkkkwk  ', ' kwk kwk  ', ' kbk kbk  '], 0, 22, PET)
OWN['own/badger-small'] = draw(['   kkkk     ', ' kkgggkkkk  ', 'kggssggwwwk ', 'kgsssggkkkwk', 'kggggggwwwwb', 'kbbbbbbkkkk ', ' kbk  kbk   '], 20, 25, PET)
def thumb():       # somebody's holding the page still. It's got a bit of jam on it
    from PIL import ImageDraw
    im = Image.new('RGBA', (32, 32)); d = ImageDraw.Draw(im); ln, skin, lit, dark, nail, jam = [tuple(c) + (255,) for c in ((60, 34, 30), (240, 190, 158), (252, 214, 188), (212, 152, 122), (252, 226, 214), (186, 40, 62))]
    d.rounded_rectangle((8, -8, 23, 31), 7, fill=skin, outline=ln); d.line([(10, 0), (10, 25)], fill=lit, width=2); d.line([(21, 0), (21, 26)], fill=dark, width=2)
    d.rounded_rectangle((11, 18, 20, 30), 4, fill=nail, outline=dark); d.line([(11, 9), (20, 9)], fill=dark); d.line([(12, 12), (19, 12)], fill=dark); d.ellipse((19, 21, 23, 26), fill=jam); return im
OWN['own/thumb'] = thumb()
OWN['own/goose-held'] = draw([r[:15] for r in GOOSE[:14]], 2, 11, {**INK, 'w': (252, 252, 248), 'o': (240, 150, 40)})
OWN['own/bonnet'] = draw(['  kkkkkk  ', ' kpppppqk ', 'kpppppppqk', 'kwwwwwwwwk', 'kw      wk', ' w      w ', ' k      k ', ' kq    qk ', '  kqqqqk  '], 11, 1, {'k': (0, 0, 0), 'p': (150, 110, 170), 'q': (112, 76, 134), 'w': (250, 244, 232)})
OWN['own/broom'] = draw(['   k   '] + ['  kbk  '] * 20 + [' krrrk ', 'kyoyoyk', 'kyoyoyk', 'kyoyoyk', 'koyoyok', 'k k k k'], 22, 3, INK)
OWN['own/duster'] = draw(['  kkkk  ', ' kpqpqk ', 'kpqpqppk', 'kqpppqpk', 'kpqpqpqk', ' kpqpqk ', '  kkkk  ', '   kbk  ', '   kbk  ', '   kbk  ', '   kbk  ', '   kbk  ', '   kbk  ', '    k   '], 21, 4, {**INK, 'p': (236, 150, 176), 'q': (196, 96, 130)})
OWN['own/mallet'] = draw([' kkkkkk ', 'kbbbbbok', 'kbbbbbok', 'kbbbbbok', ' kkkkkk ', '  kbk   ', '  kbk   ', '  kbk   ', '  kbk   ', '  kbk   ', '  kbk   ', '   k    '], 20, 11, {**INK, 'b': (150, 104, 60), 'o': (110, 72, 38)})
OWN['own/tags'] = draw(['         w         ', '  kkk         kkk  ', '  kwk         kwk  ', '                   ', '        kkkk       ', '       kwwwwwk     ', '       kwrrrwk     ', '       kwwwwwk     ', '        kkkkk      ', '                   ', '   kkk       kkk   ', '   kwk       kwk   '], 6, 10, INK)
OWN['own/spare-hand'] = draw(['kk k k', 'kwkwkw', 'kwwwwk', ' kwwk ', ' kwk  ', ' kwk  ', 'kwk   ', 'kwk   ', ' kk   '], 1, 19, {'k': (0, 0, 0), 'w': (226, 218, 196)})
OWN['own/big-chin'] = draw(['k      k', 'kffffffk', 'kffkkffk', 'kffffffk', ' kffffk ', '  kkkk  '], 12, 8, INK)
OWN['own/snow'] = draw(['        wwww        ', '      wwwwwwww      ', '     www ww www     ', '                    ', '                    ', '                    ', '                    ', '                    ', '                    ', '  wwww        wwww  ', ' wwwwww      wwwwww ', ' ww  w        w  ww '], 6, 0, {'w': (255, 255, 255)})
def pane(lost=0):       # the knight in the window: a tall thin sheet of colored glass, with lead round every piece. It loses the gold, and then the blue
    from PIL import ImageDraw
    im = Image.new('RGBA', (32, 32)); d = ImageDraw.Draw(im); lead = (24, 20, 40, 255)
    sky, sky2, red, red2, gold, gold2, skin, steel, steel2, green = [(a, b, c, 255) for a, b, c in ((66, 120, 206), (110, 170, 232), (206, 52, 48), (150, 28, 40), (250, 206, 74), (232, 160, 40), (244, 212, 176), (206, 216, 232), (160, 174, 200), (70, 150, 100))]
    if lost < 2:
        d.polygon([(7, 31), (7, 9), (10, 4), (16, 0), (21, 4), (24, 9), (24, 31)], fill=sky, outline=lead)
        for a, b, c in ((8, 12, sky2), (21, 10, sky2), (8, 24, green), (21, 24, green), (20, 17, sky2), (8, 18, sky2)): d.rectangle((a, b, a + 2, b + 4), fill=c)
        for a in ((7, 11, 11, 13), (7, 17, 11, 16), (20, 13, 24, 11), (20, 17, 24, 18), (7, 23, 10, 23), (21, 23, 24, 23), (11, 4, 13, 7), (20, 4, 18, 7)): d.line(a, fill=lead)
    d.polygon([(10, 31), (9, 18), (12, 12), (19, 12), (22, 18), (21, 31)], fill=red, outline=lead); d.polygon([(10, 30), (10, 20), (12, 20), (12, 30)], fill=red2); d.polygon([(19, 30), (19, 20), (21, 20), (21, 30)], fill=red2)
    d.rectangle((13, 14, 18, 22), fill=steel, outline=lead); d.rectangle((14, 17, 17, 17), fill=steel2); d.rectangle((13, 23, 15, 31), fill=steel2, outline=lead); d.rectangle((16, 23, 18, 31), fill=steel, outline=lead)
    d.ellipse((12, 5, 19, 12), fill=skin, outline=lead); d.point([(14, 8), (17, 8)], fill=lead); d.line((15, 10, 16, 10), fill=lead)
    if lost < 1:
        d.ellipse((10, 0, 21, 8), outline=gold); d.arc((11, 3, 20, 14), 180, 360, fill=gold2)
        d.ellipse((2, 11, 11, 20), fill=gold, outline=lead); d.ellipse((5, 14, 8, 17), fill=(255, 244, 190, 255)); d.line((3, 13, 5, 15), fill=gold2); d.line((9, 17, 10, 19), fill=gold2)
    for y in range(3, 20): im.putpixel((26, y), lead); im.putpixel((27, y), red if y % 4 else red2); im.putpixel((28, y), lead)
    im.putpixel((27, 2), lead); d.rectangle((24, 19, 30, 20), fill=lead); d.rectangle((26, 21, 28, 24), fill=steel2, outline=lead); d.line((20, 17, 25, 21), fill=lead); d.line((20, 18, 25, 22), fill=red); d.line((20, 19, 25, 23), fill=lead)
    return im
for i, n in enumerate(('pane', 'pane-less', 'pane-least')): OWN['own/' + n] = pane(i)
# The Dragon's Stair. The kobolds' heads are all in the same place, so a hat fits any of them
OWN['own/official'] = draw(['   kkkkkkk   ', '   kbbbbok   ', '   kbbbbok   ', '   kbbbbok   ', '   kyyyyyk   ', '   kbbbbok   ', 'kkkkkkkkkkkkk', ' koooooooook '], 8, 0, {**INK, 'b': (58, 52, 84), 'o': (36, 32, 56)})
OWN['own/kerchief'] = draw(['   kkkkk   ', '  krrwrrk  ', ' krwrrrwrk ', ' krrrwrrrrk', ' kkkkkkkrrk', '        krk', '       krrk', '        kk '], 9, 1, INK)
OWN['own/knitting'] = draw(['k          k', 'sk        ks', ' sk      ks ', '  skkkkkks  ', ' kvVvVvVvVk ', ' kVvVvVvVvk ', ' kvVvVvVvVk ', ' kyyyyyyyyk ', ' kvVvVvVvVk ', ' kVvVvVvVvk ', ' kvVvVvVvVk ', ' kyyyyyyyyk ', ' kVvVvVvVvk ', ' kk k kk k  '], 5, 15, {**INK, 'V': (104, 176, 86)})
OWN['own/half-moons'] = draw(['kkk kkk', 'kwkkkwk', ' k   k '], 10, 9, {'k': (240, 210, 110), 'w': (210, 236, 250)})
OWN['own/volume'] = draw(['kkkkkkkkkk', 'kddwkkwddk', 'kdwwwwwwdk', 'kdwgwwgwdk', 'kdwwwwwwdk', 'kdwgwwgwdk', 'kddddddddk', ' kkkkkkkk '], 2, 18, INK)
OWN['own/nightcap'] = draw(['       kk  ', '      kwwk ', '   kkkkwwk ', '  kpqpqkk  ', ' kpqpqpk   ', 'kpqpqpqpk  ', 'kwwwwwwwwk ', ' kkkkkkkk  '], 9, 1, {**INK, 'p': (96, 140, 206), 'q': (62, 100, 168)})
OWN['own/baby'] = draw(['   kkkk  ', '  kwwwwk ', ' kwggggwk', ' kwkgkgwk', ' kwgGggwk', '  kwwwwk ', ' kwwwwwwk', ' kwwwwwwk', '  kwwwwk ', '   kkkk  '], 20, 8, {'k': (0, 0, 0), 'w': (250, 226, 190), 'g': (148, 138, 146), 'G': (200, 90, 90)})
OWN['own/crook'] = draw([' kkkk ', 'kbbbbk', 'kbkkbk', 'kk kbk', '   kbk'] + ['   kbk'] * 24 + ['    k '], 23, 0, INK)
OWN['own/mister-flat'] = draw(['kk  kk  ', 'kpkkpk  ', 'kppppk  ', 'kpkpkkk ', 'kpppppppk', 'kkpqpqppk', ' kppppppk', '  kkkkkk '], 2, 19, {'k': (0, 0, 0), 'p': (206, 186, 170), 'q': (170, 146, 132)})
OWN['own/snib'] = draw([' kw      kw ', ' kwk    kwk ', '  kvkkkkvk  ', ' kvVvVvVvVk ', ' kkkkkkkkkk '], 9, 2, {**INK, 'V': (104, 176, 86)})
OWN['own/ruff'] = draw(['kvVkvVkvVkvVk', 'kwkvwkvkwkvwk', ' k  k   k  k '], 8, 16, {**INK, 'V': (104, 176, 86)})
OWN['own/gorget'] = draw(['kkkkkk', 'kswwsk', ' kryk ', '  kk  '], 13, 12, INK)
def costume(lost=0):       # the Terrible Dragon: curtains, clothes pegs, and six odd shoes. The back runs off, and then the middle
    from PIL import ImageDraw
    im = Image.new('RGBA', (32, 32)); d = ImageDraw.Draw(im); ln = (18, 26, 20, 255); C = lambda *c: tuple(c) + (255,)
    green, lime, dark, leaf, gold, bone, red, sock, white = C(74, 142, 70), C(122, 186, 92), C(44, 96, 58), C(96, 160, 120), C(236, 196, 84), C(238, 224, 188), C(206, 60, 50), C(232, 110, 120), C(250, 246, 234)
    shoe = [C(206, 60, 50), C(90, 60, 38), C(60, 110, 190), C(236, 196, 84), C(150, 90, 170), C(240, 240, 240)]
    def leg(x, i, y=23): d.rectangle((x, y, x + 2, 29), fill=C(120, 108, 112), outline=ln); d.rectangle((x - 2, 28, x + 2, 31), fill=shoe[i], outline=ln)
    if lost < 1:
        leg(23, 4); leg(27, 5); d.line([(27, 15), (30, 12), (30, 6), (28, 4)], fill=ln, width=4); d.line([(27, 15), (30, 12), (30, 6), (28, 4)], fill=leaf, width=2); d.polygon([(26, 1), (31, 3), (27, 7)], fill=red, outline=ln)
        d.polygon([(19, 13), (23, 10), (28, 12), (30, 17), (29, 25), (19, 25)], fill=leaf, outline=ln)
        for x in (21, 24, 27): d.line((x, 13, x, 24), fill=dark)
        d.polygon([(21, 10), (23, 6), (25, 10)], fill=gold, outline=ln); d.line((20, 14, 20, 24), fill=bone)
    if lost < 2:
        leg(14, 2); leg(18, 3); d.polygon([(10, 12), (14, 8), (19, 8), (21, 12), (21, 25), (10, 25)], fill=dark, outline=ln)
        for x, y in ((13, 11), (17, 13), (13, 16), (18, 18), (14, 21), (19, 23), (18, 10)): d.point((x, y), fill=gold); d.point((x + 1, y), fill=red)
        d.polygon([(13, 8), (15, 4), (18, 8)], fill=gold, outline=ln); d.line((11, 13, 11, 24), fill=bone)
    leg(5, 0); leg(9, 1); d.polygon([(4, 14), (7, 9), (12, 11), (12, 25), (4, 25)], fill=green, outline=ln)
    for y in (15, 18, 21): d.line((6, y, 11, y), fill=lime)
    d.polygon([(8, 9), (12, 8), (11, 12)], fill=gold, outline=ln)
    d.polygon([(0, 8), (3, 5), (6, 2), (12, 2), (14, 6), (12, 11), (8, 12), (7, 10), (0, 10)], fill=green, outline=ln)       # its head, with the mouth open
    d.polygon([(1, 13), (8, 12), (12, 11), (11, 15), (3, 16)], fill=green, outline=ln); d.rectangle((2, 11, 8, 12), fill=C(90, 24, 30)); d.line([(6, 12), (2, 12), (0, 14), (0, 16)], fill=sock, width=1); d.point((1, 16), fill=sock)
    for x in (1, 3, 5): d.rectangle((x, 10, x, 11), fill=bone)
    for x in (4, 7): d.point((x, 13), fill=bone)
    d.ellipse((6, 3, 10, 7), fill=white, outline=ln); d.point([(7, 5), (8, 5)], fill=ln); d.point((2, 7), fill=ln); d.line((4, 6, 5, 4), fill=lime)
    for x in (8, 11): d.line([(x, 2), (x + 1, 0)], fill=bone, width=1); d.point((x + 2, 0), fill=bone)
    if lost: d.line([(13 if lost > 1 else 22, y) for y in range(12, 26)], fill=C(0, 0, 0)[:3] + (0,)); [im.putpixel(((13 if lost > 1 else 22), y), white) for y in range(13, 25, 2)]
    if not lost: return im
    out = Image.new('RGBA', (32, 32)); out.paste(im, (4 if lost == 1 else 9, 0)); return out
for i, n in enumerate(('costume', 'costume-less', 'costume-least')): OWN['own/' + n] = costume(i)
# Aldermark
OWN['own/helmet'] = draw(['    kk    ', '   kggk   ', '  kbbbbk  ', ' kbBbbbbk ', ' kbBbyybk ', ' kbbbyybk ', 'kddddddddk', 'kkkkkkkkkk'], 11, -1 + 1, {**INK, 'b': (52, 66, 116), 'B': (92, 110, 170), 'd': (28, 36, 70)})
OWN['own/stripes'] = draw(['kwwk', 'wkkw', ' ww ', 'kwwk'], 8, 13, {'k': (40, 50, 90), 'w': (244, 240, 226)})
OWN['own/lamp-pole'] = draw(['  kkk ', ' kyyok', 'kkyokk', 'kskkbk', 'kskkbk', 'kkkkbk'] + ['   kbk'] * 25, 25, 0, INK)
OWN['own/mittens'] = draw([' k k      k k ', 'kSkSk    kskSk', 'ksSsSk  kSsSsk', 'kSsSskkkksSsSk', 'ksSsSk kkSsSsk', ' kkkk    kkkk '], 9, 15, {'k': (0, 0, 0), 's': (250, 206, 96), 'S': (206, 96, 70)})
OWN['own/purr'] = draw([' k    k ', 'kokkkkok', 'kowoowok', 'kovoovok', 'kowkkwok', ' koooook', '  kkkkk '], 12, 14, {**INK, 'o': (232, 140, 60), 'v': (70, 150, 80)})
OWN['own/loaf'] = draw(['   kkkkkk  ', ' kkoooooskk', 'koskoskosok', 'kooooooooodk'[:11], 'kdooooooddk', ' kkkkkkkkk '], 10, 16, {'k': (0, 0, 0), 'o': (190, 126, 62), 's': (232, 182, 110), 'd': (138, 84, 38)})
OWN['own/slab'] = draw(['kkkkkkkkkkkk', 'ksssssssssgk', 'kskkskkkksgk', 'ksssssssssgk', 'kskkkkskksgk', 'ksssssssssgk', 'kskkkkkkssgk', 'kggggggggggk', 'kkkkkkkkkkkk'], 10, 16, {'k': (40, 36, 40), 's': (222, 216, 204), 'g': (166, 158, 148)})
OWN['own/chisel'] = draw([' kk ', 'krrk', 'krrk', 'krrk', ' kk ', ' ksk', ' ksk', ' ksk', ' ksk', 'kssk', 'kkkk'], 3, 15, INK)
OWN['own/stick'] = draw([' k '] + ['kbk', 'kbk', 'kbk', 'kok', 'kbk', 'kok', 'kbk'] * 4 + [' k '], 25, 1, {**INK, 'b': (160, 112, 64), 'o': (206, 160, 104)})
OWN['own/eggs'] = draw(['   kkkk   ', '  k    k  ', ' k wkww k ', 'kkwwwwwwkk', 'kbobobobok', 'kobobobobk', ' kbobobok ', '  kkkkkk  '], 11, 16, INK)
HEN = ['        kkk ', '       krrrk', '       kwwkk', 'kk     kwkwo', 'kwk    kwwoo', 'kwwkkkkwwrk ', 'kwwwwwwwwrk ', ' kwwswwwwwk ', ' kwwsswwwwk ', '  kwwwwwwk  ', '   kkkkkk   ', '    o  o    ', '   oo oo    ']
OWN['own/hen'] = draw([r[::-1] for r in HEN], 9, 18, {**INK, 'w': (236, 196, 140), 's': (196, 140, 84), 'o': (246, 180, 60)})
OWN['own/ledger'] = draw(['kkkkkkkkkkkk', 'krdkwwwwwwrk', 'krdkwgggwwrk', 'krdkwwwwwwrk', 'krdkwggggwrk', 'krdkwwwwwwrk', 'krrrrrrrrrrk', 'kwwwwwwwwwwk', 'kwswswswswwk', 'kkkkkkkkkkkk'], 9, 15, INK)
OWN['own/tib-crown'] = draw(['k  kk  k ', 'yk kyk yk', 'yykyyykyk', 'kyyrryyyk', 'koyyyyyok', ' kkkkkkk '], 12, 1, INK)
OWN['own/duck'] = draw(['  kkkk    ', ' kyyyyk   ', ' kykyyk   ', 'oooyyyk k ', ' ookyykkyk', '  kyyyyyyk', ' kyyyoooyk', ' kyyyyyoyk', '  kyyyyyk ', '   kkkkk  '], 20, 13, INK)
OWN['own/night-candle'] = draw(['  y  ', ' yYy ', '  y  ', ' kwk ', ' kwk ', ' kwk ', 'kkkkk', 'kgggk', ' kkk '], 4, 13, {**INK, 'Y': (255, 250, 214)})
OWN['own/blindfold'] = draw(['kwwwwwwk  ', 'kwwwwwwwk ', ' kkkkkkwwk', '       kwk', '        k '], 12, 6, {'k': (96, 92, 100), 'w': (252, 250, 244)})
OWN['own/balance'] = draw(['     k     ', '    kyk    ', ' kkkkykkkk ', 'kyyyyyyyyyk', ' k kkykk k ', ' k  kyk  k ', 'k k kyk k k', 'k k kyk k k', 'kkkkkykkkkk', 'koookykoook', ' kkk kyk kk'[:11], '     kyk   '[:11], '     kk    '], 0, 9, {'k': (70, 54, 30), 'y': (236, 196, 92), 'o': (196, 146, 52)})
OWN['own/wig'] = draw(['    kkkk    ', '  kkwwwwkk  ', ' kwwwgwwwwk ', ' kwgwwwwgwk ', 'kwwk    kwwk', 'kwgk    kgwk', 'kgwk    kwgk', 'kwwk    kwwk', 'kgwk    kwgk', 'kwgk    kgwk', 'kwwk    kwwk', 'kgwk    kwgk', 'kwgk    kgwk', ' kkk    kkk '], 10, 1, {'k': (92, 84, 92), 'w': (250, 246, 236), 'g': (204, 194, 188)})          # a judge's, right down to the elbows
OWN['own/mop'] = draw(['    kkkk    ', '  kkmmmmkk  ', ' kmommomomk ', ' kmommomomk ', 'kmomkommkomk', 'komk    komk', 'kmok    kmok', 'kmmk    kmmk', 'kmmk    kmok', 'komk    komk', 'kmok    kmok', ' kk      kk '], 10, 1, {'k': (86, 74, 58), 'm': (232, 220, 188), 'o': (190, 172, 134)})
def longarm(lost=0):       # the Long Arm of the Law: iron that folds up like a garden gate, and a very large glove. It gets shorter
    from PIL import ImageDraw
    im = Image.new('RGBA', (32, 32)); d = ImageDraw.Draw(im); C = lambda *c: tuple(c) + (255,); ln, iron, lit, dark, brass, black, shine, cuff, navy = C(18, 18, 28), C(134, 146, 170), C(196, 206, 224), C(88, 98, 122), C(236, 190, 80), C(40, 42, 56), C(84, 90, 114), C(250, 248, 240), C(52, 66, 116)
    n = 3 - lost; x0 = 29 - n * 5
    d.rectangle((28, 6, 30, 29), fill=ln); d.line((29, 7, 29, 28), fill=lit); d.rectangle((23, 25, 31, 29), fill=navy, outline=ln); d.point([(25, 27), (27, 27)], fill=brass)          # the stand that it's on
    for q in (24, 29): d.ellipse((q - 1, 28, q + 2, 31), fill=dark, outline=ln)
    for k, q in ((ln, 3), (None, 1)):
        for i in range(n):
            a = x0 + i * 5; d.line((a, 16, a + 5, 8), fill=k or iron, width=q); d.line((a, 8, a + 5, 16), fill=k or lit, width=q)
    for i in range(n): d.point((x0 + i * 5 + 2, 12), fill=brass)
    x, y = lost * 5 - 1, -1
    d.polygon([(10 + x, 8 + y), (15 + x, 8 + y), (15 + x, 18 + y), (10 + x, 18 + y)], fill=cuff, outline=ln); d.line((12 + x, 9 + y, 12 + x, 17 + y), fill=lit); d.point([(14 + x, 10 + y), (14 + x, 16 + y)], fill=brass)
    d.rectangle((3 + x, 8 + y, 10 + x, 18 + y), fill=black, outline=ln)          # the glove, palm toward you
    for i, (w, h) in enumerate(((3, 0), (0, 3), (0, 6), (2, 9))): d.rectangle((w + x, 7 + h + y, 5 + x, 9 + h + y), fill=black, outline=ln); d.point((w + 1 + x, 8 + h + y), fill=shine)
    d.polygon([(6 + x, 8 + y), (5 + x, 3 + y), (8 + x, 2 + y), (10 + x, 8 + y)], fill=black, outline=ln); d.point((7 + x, 4 + y), fill=shine)
    d.line((6 + x, 13 + y, 8 + x, 11 + y), fill=brass); d.point([(8 + x, 14 + y), (6 + x, 15 + y)], fill=brass)          # the tattoo
    if not lost: return im
    out = Image.new('RGBA', (32, 32)); out.paste(im, (-2 * lost, 0)); return out
for i, n in enumerate(('long-arm', 'long-arm-less', 'long-arm-least')): OWN['own/' + n] = longarm(i)
def interest(red=False, small=False):       # a hundred years of bills, with noughts for eyes, and a drawer
    from PIL import ImageDraw
    im = Image.new('RGBA', (32, 32)); d = ImageDraw.Draw(im); C = lambda *c: tuple(c) + (255,); ln, ink, rule = C(44, 30, 24), C(60, 48, 60), C(150, 160, 190)
    page, page2, page3 = (C(250, 240, 214), C(232, 212, 170), C(206, 182, 136)) if not red else (C(246, 150, 128), C(222, 84, 74), C(168, 44, 48)); wood, wood2, brass = C(140, 90, 50), C(98, 60, 34), C(246, 200, 84); mark = C(200, 52, 44) if not red else C(255, 244, 226)
    def sheet(pts, k, lines=True):
        d.polygon(pts, fill=k, outline=ln)
    if small:
        sheet([(9, 31), (10, 22), (14, 18), (20, 18), (23, 23), (23, 31)], page2); sheet([(11, 30), (12, 20), (21, 21), (21, 30)], page)
        for x in (13, 17): d.ellipse((x, 22, x + 3, 26), fill=C(255, 255, 255), outline=ink)
        d.rectangle((14, 27, 18, 29), fill=wood, outline=ln); d.point((16, 28), fill=brass); return im
    sheet([(1, 31), (3, 22), (1, 15), (6, 10), (5, 4), (12, 5), (15, 0), (20, 4), (27, 3), (26, 10), (31, 14), (28, 21), (31, 31)], page3)          # all of it
    for pts, k in (([(0, 20), (6, 16), (9, 23), (3, 27)], page2), ([(25, 16), (31, 18), (30, 25), (24, 23)], page2), ([(4, 6), (11, 3), (13, 10), (6, 12)], page), ([(19, 2), (27, 5), (25, 12), (18, 9)], page2), ([(11, 1), (18, 3), (17, 8), (10, 7)], page), ([(2, 26), (9, 24), (10, 31), (2, 31)], page), ([(22, 25), (30, 26), (30, 31), (21, 31)], page2)): sheet(pts, k)
    sheet([(6, 9), (25, 8), (27, 27), (5, 28)], page)
    for y in (11, 25): d.line((8, y, 24, y), fill=rule if not red else page3)
    for x in (8, 17): d.ellipse((x, 11, x + 7, 20), fill=C(255, 255, 255), outline=ink); d.ellipse((x + 1, 12, x + 6, 19), outline=ink); d.rectangle((x + 2, 15, x + 3, 17), fill=mark)          # two noughts, looking at you
    d.line((7, 9, 14, 11), fill=ink); d.line((25, 8, 18, 11), fill=ink)
    d.rectangle((9, 21, 23, 27), fill=wood, outline=ln); d.rectangle((10, 22, 22, 23), fill=ln); d.rectangle((14, 25, 18, 25), fill=brass)
    for x in (11, 13, 16, 19, 21): d.point((x, 22), fill=brass)
    for x, y in ((3, 29), (7, 30), (12, 30), (15, 29), (20, 30), (25, 29), (29, 30), (10, 29), (23, 30)): d.rectangle((x, y, x + 1, y + 1), fill=brass, outline=None)
    for x, y in ((8, 5), (12, 4), (22, 6), (4, 21), (27, 20), (5, 28), (26, 28)): d.point([(x, y), (x + 1, y), (x + 2, y + 1)], fill=mark)
    return im
OWN['own/interest'] = interest(); OWN['own/interest-red'] = interest(True); OWN['own/interest-small'] = interest(small=True)
def mare():       # the Night Mare: a big black horse, with the sky in her, and somebody's very bad plaits
    from PIL import ImageDraw
    im = Image.new('RGBA', (32, 32)); d = ImageDraw.Draw(im); C = lambda *c: tuple(c) + (255,); ln, hide, lit, deep, mane, pale, star = C(12, 9, 28), C(46, 42, 82), C(78, 72, 130), C(30, 26, 56), C(140, 128, 208), C(196, 188, 240), C(255, 246, 208)
    d.polygon([(26, 11), (29, 13), (31, 20), (30, 28), (27, 25), (27, 18)], fill=mane, outline=ln); d.line((28, 15, 29, 24), fill=pale)          # her tail
    for x, k in ((13, deep), (23, deep)): d.polygon([(x, 19), (x + 4, 19), (x + 3, 30), (x, 30)], fill=k, outline=ln)
    d.ellipse((8, 9, 28, 22), fill=hide, outline=ln); d.line((13, 10, 24, 10), fill=lit); d.line((11, 11, 13, 10), fill=lit)
    for x in (9, 20): d.polygon([(x, 19), (x + 4, 19), (x + 3, 30), (x, 30)], fill=hide, outline=ln); d.line((x + 1, 21, x + 1, 27), fill=lit); d.rectangle((x, 29, x + 3, 31), fill=pale, outline=ln)
    for x in (14, 24): d.rectangle((x, 29, x + 3, 31), fill=mane, outline=ln)
    d.polygon([(8, 17), (6, 9), (8, 3), (13, 3), (17, 11), (13, 18)], fill=hide, outline=ln); d.polygon([(0, 10), (1, 7), (6, 3), (10, 2), (11, 7), (6, 10), (3, 12), (1, 12)], fill=hide, outline=ln)          # neck, and head
    d.polygon([(8, 3), (8, 0), (11, 3)], fill=hide, outline=ln); d.line((2, 8, 6, 5), fill=lit); d.point([(1, 10), (2, 10)], fill=ln); d.rectangle((5, 5, 7, 7), fill=star); d.point((5, 6), fill=ln); d.point((6, 6), fill=ln)
    for x, y in ((11, 2), (13, 5), (15, 8), (17, 11)): d.ellipse((x - 1, y - 1, x + 3, y + 3), fill=mane, outline=ln); d.point((x + 1, y), fill=pale)
    for x, y in ((13, 14), (18, 13), (22, 16), (16, 18), (25, 14), (10, 9), (20, 20), (12, 21)): d.point((x, y), fill=star)
    d.point([(17, 13), (19, 13), (18, 12), (18, 14)], fill=pale); return im
OWN['own/mare'] = mare()
def coat():       # the sun's coat, with nobody in it
    from PIL import ImageDraw
    im = Image.new('RGBA', (32, 32)); d = ImageDraw.Draw(im); C = lambda *c: tuple(c) + (255,); ln, wool, lit, dim, gold, pale, brass = C(38, 34, 48), C(148, 144, 158), C(186, 182, 194), C(110, 106, 124), C(240, 188, 72), C(255, 226, 136), C(250, 206, 90)
    for m in (0, 1):
        f = lambda pts: [(31 - x, y) if m else (x, y) for x, y in pts]
        d.polygon(f([(9, 5), (5, 8), (0, 18), (4, 22), (7, 18), (10, 13)]), fill=wool, outline=ln); d.polygon(f([(0, 18), (4, 22), (3, 24), (0, 21)]), fill=gold, outline=ln); d.line(f([(4, 11), (2, 16)]), fill=lit)          # a sleeve, and nobody's arm in it
        d.point(f([(5, 14), (6, 14), (5, 15), (6, 15), (4, 14)]), fill=gold); d.point(f([(5, 13), (4, 15), (6, 16)]), fill=ln)
    d.polygon([(9, 4), (22, 4), (25, 14), (27, 30), (24, 29), (21, 31), (18, 29), (15, 31), (12, 29), (8, 31), (4, 30), (6, 14)], fill=wool, outline=ln)
    d.polygon([(11, 3), (20, 3), (18, 9), (16, 17), (13, 9)], fill=gold, outline=ln); d.line((15, 5, 15, 12), fill=pale); d.line((17, 5, 16, 11), fill=pale)          # what's inside it
    d.polygon([(10, 2), (8, 7), (11, 11), (15, 17), (13, 8), (12, 3)], fill=lit, outline=ln); d.polygon([(21, 2), (23, 7), (20, 11), (16, 17), (18, 8), (19, 3)], fill=lit, outline=ln)
    d.line((16, 18, 16, 28), fill=ln); d.line((8, 15, 7, 26), fill=lit); d.line((23, 15, 24, 26), fill=dim); d.line((13, 20, 12, 27), fill=dim)
    d.ellipse((12, 17, 17, 22), fill=brass, outline=ln); d.point([(14, 19), (15, 20)], fill=ln); d.point((13, 18), fill=pale)          # the one button
    d.rectangle((7, 21, 11, 26), fill=C(122, 96, 116), outline=ln); d.rectangle((9, 23, 11, 25), fill=C(92, 116, 132)); d.point([(7, 20), (11, 27), (6, 24)], fill=pale)          # a patch, with a patch on it
    d.rectangle((19, 22, 24, 23), fill=dim, outline=ln); d.polygon([(20, 22), (20, 18), (23, 17), (23, 22)], fill=C(250, 244, 226), outline=ln); d.point([(21, 19), (22, 20), (21, 21)], fill=C(120, 90, 90))          # and a list in the pocket
    return im
OWN['own/coat'] = coat()
def woolmoth():       # a clothes moth, as big as a sheep, and about the same to stroke
    from PIL import ImageDraw
    im = Image.new('RGBA', (32, 32)); d = ImageDraw.Draw(im); C = lambda *c: tuple(c) + (255,); ln, fluff, lit, dim, wing, wing2, spot, white = C(44, 36, 56), C(222, 212, 200), C(248, 242, 232), C(176, 164, 160), C(150, 138, 164), C(190, 178, 196), C(96, 82, 116), C(255, 255, 255)
    for m in (0, 1):
        f = lambda pts: [(31 - x, y) if m else (x, y) for x, y in pts]; e = lambda x, y, w, h: ((31 - x - w, y, 31 - x, y + h) if m else (x, y, x + w, y + h))
        d.polygon(f([(12, 13), (7, 3), (2, 1), (0, 5), (1, 12), (6, 17), (12, 18)]), fill=wing, outline=ln); d.polygon(f([(12, 18), (5, 18), (2, 22), (4, 27), (9, 26), (13, 22)]), fill=wing2, outline=ln)
        d.ellipse(e(3, 5, 4, 5), fill=wing2, outline=spot); d.point(f([(5, 7), (5, 8), (6, 22), (7, 22)]), fill=spot); d.line(f([(9, 9), (11, 14)]), fill=wing2)
        d.line(f([(13, 6), (11, 2), (9, 0)]), fill=ln); d.point(f([(10, 3), (12, 1), (8, 2)]), fill=ln)          # feelers
        d.line(f([(13, 25), (12, 29)]), fill=ln)
    for x, y, r in ((16, 22, 5), (13, 21, 3), (19, 21, 3), (16, 26, 3), (13, 17, 3), (19, 17, 3)): d.ellipse((x - r, y - r, x + r - 1, y + r - 1), fill=fluff, outline=ln)
    d.ellipse((11, 15, 20, 28), fill=fluff); d.point([(13, 20), (17, 22), (15, 25), (18, 18), (13, 24)], fill=lit); d.point([(14, 22), (18, 25), (16, 19)], fill=dim)
    d.ellipse((10, 5, 21, 16), fill=lit, outline=ln)
    for x in (11, 16): d.ellipse((x, 7, x + 4, 12), fill=white, outline=ln); d.rectangle((x + 2, 9, x + 2, 10), fill=ln)
    d.rectangle((14, 14, 17, 15), fill=ln); d.point([(14, 14), (17, 14)], fill=white); return im
OWN['own/woolmoth'] = woolmoth()
def foothill():       # a hill, with its feet out from under the grass, and they're cold
    from PIL import ImageDraw
    im = Image.new('RGBA', (32, 32)); d = ImageDraw.Draw(im); C = lambda *c: tuple(c) + (255,); ln, grass, lit, dim, rock, skin, warm, blue, gorse, wool, white = C(30, 40, 34), C(104, 140, 84), C(146, 178, 104), C(78, 108, 74), C(134, 130, 126), C(222, 180, 164), C(240, 206, 188), C(140, 152, 204), C(238, 200, 74), C(244, 240, 230), C(255, 255, 255)
    for x in (8, 19): d.rectangle((x, 20, x + 4, 28), fill=skin, outline=ln); d.line((x + 1, 21, x + 1, 26), fill=warm)          # shins
    d.polygon([(1, 22), (2, 15), (6, 8), (11, 3), (16, 1), (21, 4), (26, 10), (29, 16), (31, 22), (26, 24), (22, 22), (17, 24), (12, 22), (7, 24)], fill=grass, outline=ln)
    d.polygon([(6, 9), (11, 4), (16, 2), (18, 4), (12, 8), (7, 14), (4, 18), (3, 16)], fill=lit); d.polygon([(23, 9), (28, 17), (29, 21), (25, 22), (22, 20), (25, 16)], fill=dim)
    d.polygon([(20, 6), (24, 9), (25, 12), (21, 10)], fill=rock, outline=ln)
    for x, y in ((5, 19), (9, 21), (24, 20), (27, 20), (18, 21), (14, 21)): d.line((x, y, x, y + 1), fill=lit)
    for x, y in ((10, 6), (22, 14), (26, 17), (4, 17)): d.point([(x, y), (x + 1, y), (x, y + 1)], fill=gorse); d.point((x + 1, y + 1), fill=dim)
    for x in (8, 15): d.ellipse((x, 11, x + 5, 16), fill=white, outline=ln); d.rectangle((x + 1, 14, x + 2, 15), fill=ln)          # looking at its feet
    d.line((8, 9, 11, 8), fill=ln); d.line((17, 8, 20, 9), fill=ln); d.line([(11, 20), (12, 19), (14, 19), (15, 20)], fill=ln)
    d.ellipse((15, 0, 20, 3), fill=wool, outline=ln); d.point([(14, 1), (14, 2)], fill=ln)          # a sheep, up on the top
    for x in (0, 16):          # the feet. They're blue at the ends
        d.polygon([(x + 5, 24), (x + 12, 24), (x + 15, 28), (x + 15, 31), (x, 31), (x, 27)], fill=skin, outline=ln); d.line((x + 6, 25, x + 11, 25), fill=warm); d.line((x + 5, 26, x + 12, 26), fill=warm)
        for a, z in ((1, 4), (6, 7), (9, 10), (12, 13)): d.rectangle((x + a, 28, x + z, 30), fill=blue); d.line((x + a, 28, x + z, 28), fill=warm); d.point((x + a, 29), fill=white)
        for q in (5, 8, 11, 14): d.line((x + q, 28, x + q, 31), fill=ln)
    return im
def wind():       # the North Wind, out of the corner of an old map
    from PIL import ImageDraw
    im = Image.new('RGBA', (32, 32)); d = ImageDraw.Draw(im); C = lambda *c: tuple(c) + (255,); ln, face, lit, dim, blush, hair, hair2, puff, white = C(48, 62, 92), C(196, 214, 232), C(228, 238, 246), C(158, 180, 208), C(226, 164, 180), C(244, 246, 250), C(196, 206, 226), C(232, 242, 250), C(255, 255, 255)
    for x, y, r in ((27, 7, 4), (29, 13, 3), (28, 19, 4), (26, 25, 4), (22, 4, 4), (16, 3, 4), (11, 5, 3), (21, 28, 3)): d.ellipse((x - r, y - r, x + r, y + r), fill=hair, outline=ln)          # a good deal of cloud
    for x, y, r in ((26, 8, 3), (27, 19, 3), (25, 24, 3), (21, 5, 3), (16, 5, 3)): d.ellipse((x - r, y - r, x + r, y + r), fill=hair2)
    d.ellipse((8, 5, 27, 27), fill=face, outline=ln); d.ellipse((11, 7, 22, 14), fill=lit)
    d.ellipse((7, 14, 18, 26), fill=lit, outline=ln); d.ellipse((9, 17, 15, 23), fill=blush); d.point([(10, 18), (11, 17)], fill=white)          # the cheek that you can see best
    d.ellipse((18, 15, 26, 25), fill=dim); d.ellipse((19, 16, 25, 23), fill=blush)
    d.polygon([(4, 16), (8, 15), (9, 19), (8, 22), (4, 21), (3, 18)], fill=C(206, 128, 150), outline=ln); d.rectangle((3, 18, 4, 19), fill=ln)          # lips
    d.polygon([(7, 9), (10, 10), (10, 15), (6, 14), (5, 12)], fill=lit, outline=ln)          # a nose that could open letters
    for x in (11, 18): d.ellipse((x, 9, x + 4, 13), fill=white, outline=ln); d.rectangle((x + 1, 11, x + 2, 12), fill=ln)
    d.line((10, 8, 14, 6), fill=ln); d.line((11, 7, 15, 6), fill=ln); d.line((18, 6, 23, 8), fill=ln); d.line((18, 7, 22, 8), fill=ln)
    for y, a in ((16, 0), (19, 0), (22, 1)): d.line((a, y, 2, y), fill=puff)
    d.point([(0, 13), (1, 14), (0, 25), (1, 24)], fill=white); return im
def yeti():       # Mrs. Thaw, in her apron
    from PIL import ImageDraw
    im = Image.new('RGBA', (32, 32)); d = ImageDraw.Draw(im); C = lambda *c: tuple(c) + (255,); ln, fur, lit, dim, skin, apron, trim, spot, bun, white = C(58, 66, 92), C(226, 234, 242), C(250, 252, 255), C(178, 192, 214), C(140, 160, 196), C(196, 84, 88), C(250, 236, 214), C(236, 150, 140), C(204, 214, 228), C(255, 255, 255)
    for x in (9, 17): d.polygon([(x, 24), (x + 6, 24), (x + 7, 31), (x - 1, 31)], fill=fur, outline=ln); d.line((x, 31, x + 6, 31), fill=skin)
    for m in (0, 1):
        f = lambda pts: [(31 - x, y) if m else (x, y) for x, y in pts]
        d.polygon(f([(8, 11), (3, 14), (0, 21), (1, 26), (5, 26), (6, 21), (9, 17)]), fill=fur, outline=ln); d.line(f([(4, 15), (2, 21)]), fill=lit); d.polygon(f([(0, 24), (5, 24), (4, 28), (1, 28)]), fill=skin, outline=ln)
        d.point(f([(2, 23), (4, 22), (3, 19)]), fill=dim)
    d.polygon([(8, 10), (23, 10), (26, 18), (25, 27), (22, 28), (19, 27), (16, 29), (13, 27), (10, 28), (6, 27), (6, 18)], fill=fur, outline=ln)
    d.polygon([(11, 13), (20, 13), (21, 18), (23, 27), (8, 27), (10, 18)], fill=apron, outline=ln); d.line((8, 26, 23, 26), fill=trim); d.line((10, 18, 21, 18), fill=trim); d.point([(12, 21), (16, 23), (20, 21), (13, 24), (19, 24), (13, 15), (18, 15)], fill=spot)
    d.rectangle((13, 20, 18, 23), fill=trim, outline=ln)
    d.ellipse((12, 0, 19, 5), fill=bun, outline=ln); d.line((11, 2, 20, 3), fill=ln)          # her hair's up, with a spoon through it
    d.ellipse((8, 2, 23, 14), fill=fur, outline=ln); d.line((11, 4, 15, 3), fill=lit); d.ellipse((10, 5, 21, 13), fill=skin)
    for x in (11, 17): d.ellipse((x, 6, x + 3, 9), fill=white); d.rectangle((x + 1, 7, x + 2, 8), fill=ln)
    d.point([(15, 9), (16, 9)], fill=ln); d.line([(13, 11), (14, 12), (17, 12), (18, 11)], fill=ln); d.point([(14, 11), (17, 11)], fill=white); d.point([(11, 10), (20, 10)], fill=C(214, 160, 176))
    for x, y in ((8, 14), (23, 14), (7, 20), (24, 20), (9, 5), (22, 5)): d.point((x, y), fill=dim)
    return im
# Chapter Ten's. The coat on a chair, twice: once when you can't see what it is, and once when you can.
def chair(dark=False):
    from PIL import ImageDraw
    im = Image.new('RGBA', (32, 32)); d = ImageDraw.Draw(im); C = lambda *c: tuple(c) + (255,)
    ln, wood, lit, coat, coat2, brass, seat = [C(74, 80, 128)] + [C(26, 26, 44)] * 6 if dark else (C(44, 30, 30), C(150, 100, 64), C(190, 138, 92), C(86, 80, 122), C(64, 60, 96), C(234, 184, 74), C(196, 84, 90))
    for x in (8, 22): d.rectangle((x, 20, x + 2, 31), fill=wood, outline=ln)
    d.line((10, 27, 22, 27), fill=lit if not dark else ln)
    d.rectangle((7, 1, 9, 5), fill=lit, outline=ln); d.rectangle((22, 1, 24, 5), fill=lit, outline=ln)          # the tops of its back
    d.rectangle((6, 19, 25, 22), fill=seat, outline=ln)
    d.polygon([(11, 3), (20, 3), (25, 5), (28, 9), (30, 20), (26, 21), (24, 14), (24, 25), (7, 25), (7, 14), (5, 21), (1, 20), (3, 9), (6, 5)], fill=coat, outline=ln)
    if dark:
        for x in (12, 18): d.point((x, 8), fill=C(120, 130, 190))          # that might be eyes
        return im
    d.polygon([(11, 3), (20, 3), (17, 9), (14, 9)], fill=coat2, outline=ln); d.line((15, 9, 15, 24), fill=ln); d.line((8, 14, 8, 23), fill=coat2); d.line((23, 14, 23, 23), fill=coat2)
    for y in (12, 16, 20): d.point([(17, y), (18, y)], fill=brass)
    return im
def stonebox(lid=1):       # 0: shut. 1: open, and in a bad mood
    from PIL import ImageDraw
    im = Image.new('RGBA', (32, 32)); d = ImageDraw.Draw(im); C = lambda *c: tuple(c) + (255,); ln, st, lit, dim, dark, white, yel, red = C(46, 42, 50), C(166, 160, 154), C(204, 198, 190), C(124, 118, 118), C(24, 20, 34), C(250, 248, 240), C(244, 196, 66), C(176, 70, 80)
    for x in (4, 23): d.rectangle((x, 28, x + 5, 31), fill=dim, outline=ln)          # its corners, that it walks on
    d.polygon([(3, 14), (28, 14), (27, 29), (4, 29)], fill=st, outline=ln); d.line((5, 16, 5, 27), fill=lit); d.line((26, 16, 26, 27), fill=dim); d.line((5, 28, 26, 28), fill=dim)
    for x in (7, 19): d.rectangle((x, 21, x + 5, 26), fill=lit, outline=dim)
    d.line([(13, 27), (15, 24), (14, 22), (17, 20)], fill=ln)
    if lid:
        d.rectangle((4, 9, 27, 16), fill=dark, outline=ln); d.rectangle((9, 14, 22, 16), fill=red)
        for x in (5, 9, 13, 17, 21, 25): d.polygon([(x, 16), (x + 2, 16), (x + 1, 14)], fill=white)
        d.polygon([(1, 8), (4, 1), (29, 1), (30, 8)], fill=lit, outline=ln); d.line((5, 3, 27, 3), fill=white); d.line((3, 7, 29, 7), fill=dim)
        for x in (10, 19): d.rectangle((x, 10, x + 2, 12), fill=yel); d.point((x + 1, 12), fill=ln)
        d.line((9, 9, 12, 10), fill=ln); d.line((19, 10, 22, 9), fill=ln); top = 1
    else:
        d.polygon([(1, 14), (3, 8), (28, 8), (30, 14)], fill=lit, outline=ln); d.line((4, 10, 27, 10), fill=white); d.line((3, 13, 28, 13), fill=dim); top = 8
    for x, y in ((14, top), (17, top - 1 if top else 0), (20, top)):          # somebody's left it some daisies
        y = max(1, y); d.point([(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)], fill=white); d.point((x, y), fill=yel)
    return im
LETTER = {'T': ['#######', '#######', '  ###  ', '  ###  ', '  ###  ', '  ###  ', '  ###  ', '  ###  '], 'H': ['## ##', '## ##', '## ##', '#####', '#####', '## ##', '## ##', '## ##'], 'E': ['######', '######', '##    ', '##### ', '##### ', '##    ', '######', '######'], 'N': ['##  ##', '### ##', '### ##', '######', '######', '## ###', '## ###', '##  ##'], 'D': ['##### ', '######', '##  ##', '##  ##', '##  ##', '##  ##', '######', '##### ']}
def letters(im, word, x, y, fill, lit, wide=1):
    d = im.load()
    for ch in word:
        for j, row in enumerate(LETTER[ch]):
            for i, c in enumerate(row):
                if c == '#':
                    for w in range(wide):
                        if 0 <= x + i * wide + w < 32: d[x + i * wide + w, y + j] = lit if j == 0 else fill
        x += len(LETTER[ch][0]) * wide + 1
def the_end():       # three letters, and three more, and a hat
    from PIL import ImageDraw
    im = Image.new('RGBA', (32, 32)); d = ImageDraw.Draw(im); C = lambda *c: tuple(c) + (255,); ln, ink, lit, paper, white, gold, red = C(20, 18, 30), C(48, 42, 62), C(120, 112, 146), C(232, 222, 198), C(255, 255, 255), C(234, 184, 74), C(196, 72, 78)
    for x in (9, 19): d.rectangle((x, 26, x + 2, 30), fill=ink); d.line((x - 1, 31, x + 4, 31), fill=ln); d.line((x - 1, 30, x + 4, 30), fill=ink)
    d.line([(3, 12), (1, 16), (2, 20)], fill=ln, width=2); d.line([(27, 12), (30, 15), (29, 19)], fill=ln, width=2); d.ellipse((27, 18, 31, 22), fill=gold, outline=ln); d.point([(29, 19), (29, 20), (30, 20)], fill=ln); d.rectangle((0, 19, 3, 21), fill=paper, outline=ln)          # it's got a watch, and a thumb
    d.rectangle((4, 4, 27, 26), fill=paper); letters(im, 'THE', 6, 8, ink, lit); letters(im, 'END', 6, 17, ink, lit)
    d.rectangle((11, 0, 20, 3), fill=ink, outline=ln); d.line((12, 2, 19, 2), fill=red); d.rectangle((8, 3, 23, 4), fill=ln)          # a very neat hat
    for x in (12, 18): d.rectangle((x, 5, x + 2, 6), fill=white, outline=None); d.point([(x + 1, 6), (x + 1, 5)], fill=ln)
    return im
def then_what():       # and this is what it's like when it doesn't know
    from PIL import ImageDraw
    im = Image.new('RGBA', (32, 32)); d = ImageDraw.Draw(im); C = lambda *c: tuple(c) + (255,); ln, ink, lit, paper, white, yel, pink, wood = C(30, 34, 62), C(76, 94, 158), C(150, 170, 220), C(246, 238, 218), C(255, 255, 255), C(240, 186, 70), C(226, 140, 146), C(238, 212, 170)
    for x in (9, 19): d.rectangle((x, 27, x + 2, 30), fill=ink); d.line((x - 1, 31, x + 4, 31), fill=ln)
    d.line([(4, 16), (1, 18), (3, 21)], fill=ln, width=2); d.line([(26, 15), (29, 13)], fill=ln, width=2)
    d.rectangle((4, 4, 27, 27), fill=paper); letters(im, 'TH', 9, 9, ink, lit); letters(im, 'EN', 9, 19, ink, lit)
    for x in (12, 18): d.rectangle((x, 5, x + 2, 7), fill=white, outline=lit); d.point((x + 1, 6), fill=ln)
    d.polygon([(28, 2), (30, 2), (30, 17), (28, 17)], fill=yel, outline=ln); d.rectangle((28, 0, 31, 2), fill=pink, outline=ln); d.polygon([(28, 17), (31, 17), (29, 21)], fill=wood, outline=ln)          # it's Dorrie's
    d.line([(9, 3), (12, 1), (15, 3), (18, 0), (21, 3)], fill=ln); return im
def hush():       # this is what the Dark looks like
    im = Image.new('RGBA', (32, 32), (18, 18, 34, 255)); d = im.load()
    for x, y in ((7, 9), (23, 6), (25, 20), (12, 24)): d[x, y] = (255, 246, 214, 255)
    for x, y in ((16, 14), (4, 19), (19, 27), (29, 12), (14, 4)): d[x, y] = (120, 126, 176, 255)
    return im
OWN['own/corner'] = chair(True); OWN['own/chair'] = chair(); OWN['own/box'] = stonebox(); OWN['own/box-shut'] = stonebox(0); OWN['own/the-end'] = the_end(); OWN['own/then'] = then_what(); OWN['own/hush'] = hush()
OWN['own/foothill'] = foothill(); OWN['own/wind'] = wind(); OWN['own/yeti'] = yeti()
OWN['own/suitcase'] = draw(['    kkk    ', '   k   k   ', 'kkkkkkkkkkk', 'kobbbobbbok', 'kobwwobrbok', 'kobwwobrbok', 'kobbbobbbok', 'kobbbobbbok', 'kkkkkkkkkkk'], 20, 21, INK)
names = []
for f in ('peoples', 'classes', 'paths', 'chapter3', 'shore', 'steps', 'stair', 'crown', 'chapter8'):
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
