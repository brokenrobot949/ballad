"""Cleaning up a tile and giving it a paper edge. Used by bake.py."""
from PIL import Image, ImageFilter

def deshadow(im):
    """drop the baked black drop shadow: black pixels further than 1px from any colour"""
    im = im.convert('RGBA'); p = im.load(); w, h = im.size
    black = lambda x, y: p[x, y][3] > 0 and max(p[x, y][:3]) < 12
    col = lambda x, y: p[x, y][3] > 0 and max(p[x, y][:3]) >= 12
    kill = []
    for y in range(h):
        for x in range(w):
            if black(x, y):
                near = any(0 <= x+dx < w and 0 <= y+dy < h and col(x+dx, y+dy) for dx in (-1,0,1) for dy in (-1,0,1))
                if not near: kill.append((x, y))
            elif 0 < p[x, y][3] < 255 and max(p[x, y][:3]) < 40: kill.append((x, y))
    for k in kill: p[k] = (0, 0, 0, 0)
    return im

def scale2x(im):
    w, h = im.size; s = im.load(); o = Image.new('RGBA', (w*2, h*2)); d = o.load()
    g = lambda x, y: s[min(max(x,0),w-1), min(max(y,0),h-1)]
    for y in range(h):
        for x in range(w):
            P=g(x,y); A=g(x,y-1); B=g(x+1,y); C=g(x-1,y); D=g(x,y+1)
            e=[P]*4
            if C==A and C!=D and A!=B: e[0]=A
            if A==B and A!=C and B!=D: e[1]=B
            if D==C and D!=B and C!=A: e[2]=C
            if B==D and B!=A and D!=C: e[3]=D
            d[2*x,2*y],d[2*x+1,2*y],d[2*x,2*y+1],d[2*x+1,2*y+1]=e
    return o

def sticker(big, r):
    W, H = big.size; P = r + 4
    can = Image.new('RGBA', (W+2*P, H+2*P))
    a = Image.new('L', can.size); a.paste(big.split()[3].point(lambda v: 255 if v > 60 else 0), (P, P))
    m = a.filter(ImageFilter.GaussianBlur(r*0.75)).point(lambda v: 255 if v > 22 else 0).filter(ImageFilter.GaussianBlur(1))
    can.paste(Image.new('RGBA', can.size, (250, 244, 230, 255)), (0, 0), m)
    can.alpha_composite(big, (P, P))
    return can
