# Profile pictures: an oil lamp (teplok) burning in the dark, a pale figure behind it. Pixel art, scaled up with
# nearest-neighbour, with a soft bloom like the film's look.
#   foto-profil.png              — artwork only (works with any account name)
#   foto-profil-arsip-seram.png  — artwork with the name "ARSIP SERAM" on top (title font from the film)
# Each also gets a preview of TikTok's round crop. Usage: python3 make_profile.py
import numpy as np, os
from PIL import Image, ImageFilter, ImageChops, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONT = '/root/lemo-opuscar/core/fonts/f7.woff2'   # IM Fell English, the film's title font
B4 = np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]) / 16.0
hx = lambda s: np.array([int(s[i:i+2], 16) for i in (1, 3, 5)])
R = {  # material ramps, dark -> light
 'bg':   ['#05090a','#0a1110','#111a16','#1c2219','#30291a','#4d3820','#7a5226'],
 'wood': ['#0b0907','#1e140c','#3a2614','#5e3c1c','#8a5a28','#b98038'],
 'tin':  ['#0d0e0f','#22231f','#45402f','#77674a','#b09a6a','#e6cf96'],
 'skin': ['#0b0f0e','#1d2622','#3c4740','#6f7a6c','#a9ad98','#d8d6c0'],
 'cloth':['#0a0d0d','#1a2120','#36403b','#66705f','#a3a690','#d9d6bf'],
 'hair': ['#020303','#07090a','#101413','#1d221e','#2f2f24'],
}
R = {k: np.array([hx(c) for c in v]) for k, v in R.items()}


def scene(N, OX, OY):
    """The scene is designed on a 90x90 grid; (OX, OY) places it on an N x N canvas."""
    gy, gx = np.mgrid[0:N, 0:N].astype(float)
    xx, yy = gx - OX, gy - OY
    bay = B4[gy.astype(int) % 4, gx.astype(int) % 4]
    img = np.zeros((N, N, 3), int)
    def paint(mask, mat, v):
        r = R[mat]; n = len(r)
        i = np.clip(np.floor(v * (n - 1) + bay), 0, n - 1).astype(int)
        img[mask] = r[i[mask]]
    FX, FY = 36, 55                                   # the flame
    L = np.clip(1.25 * np.exp(-(np.hypot(xx - FX, (yy - FY) * 1.05) / 23.0) ** 1.6), 0, 1)
    paint(np.ones((N, N), bool), 'bg', np.clip(L * .95 + .05 * np.sin(xx * .21 + yy * .13), 0, 1))
    # the figure: pale face, long black hair, white cloth, behind the lamp on the right
    FCX, FCY = 60, 30
    fl = np.clip(1.15 * np.exp(-(np.hypot(xx - FX, yy - FY) / 30.0) ** 1.5), 0, 1)
    side = np.clip(.55 + .09 * (FCX - xx) + .03 * (yy - FCY), .15, 1)
    cloth = (((xx - FCX) / 15.0) ** 2 + ((yy - 66) / 30.0) ** 2 < 1) & (yy > 39)
    paint(cloth, 'cloth', fl * np.clip(.5 + .05 * (FCX - xx), .1, 1) * .9)
    hair = (((xx - FCX) / 9.5) ** 2 + ((yy - FCY + 1) / 11.5) ** 2 < 1) | ((np.abs(xx - FCX) < 9 - (yy - 34) * .05) & (yy > 30) & (yy < 58) & (np.abs(xx - FCX) > 3.5))
    paint(hair, 'hair', fl * .7)
    face = ((xx - FCX) / 5.6) ** 2 + ((yy - FCY - 1.5) / 7.8) ** 2 < 1
    paint(face, 'skin', np.clip(fl * side * 1.1, 0, 1))
    paint(face & (yy < FCY - 3.5) & ((xx - FCX) > -2 + (yy - FCY + 9) * .9), 'hair', fl * .5)   # fringe
    for ex in (FCX - 2.5, FCX + 2.5):                 # empty eyes in dark sockets
        paint(((xx - ex) / 2.0) ** 2 + ((yy - FCY - .5) / 1.7) ** 2 < 1, 'skin', fl * .35)
        img[(np.abs(xx - ex) < 1.2) & (np.abs(yy - (FCY + .5)) < 1.2)] = hx('#000000')
    paint(face & (np.abs(xx - FCX) > 4.2) & (yy > FCY - 4), 'hair', fl * .55)   # hair over the sides of the face
    # the teplok on a plank
    paint((yy >= 76) & (yy <= 78) & (np.abs(xx - FX) < 19), 'wood', np.clip(L * 1.3 - (yy - 76) * .12, 0, 1))
    paint(((xx - FX) / 9.0) ** 2 + ((yy - 71.5) / 4.6) ** 2 < 1, 'tin', np.clip(L * .78 - (xx - FX) * .025 + (71 - yy) * .04, 0, 1))
    paint((np.abs(xx - FX) < 3.5) & (yy >= 64) & (yy <= 67), 'tin', np.clip(L * .85 - (xx - FX) * .05, 0, 1))
    paint((np.abs(xx - FX) < 5.5) & (yy >= 62) & (yy <= 63), 'tin', np.clip(L * .95, 0, 1))   # burner gallery
    cx = np.arange(N) - OX
    for y in range(41, 63):                           # glass chimney: a bulb that narrows into a neck
        w = 5.6 - ((y - 57.5) / 5.5) ** 2 * 1.6 if y >= 52 else 3.2
        row = np.abs(cx - FX) <= w
        edge = np.abs(np.abs(cx - FX) - w) < 1.0
        Y = y + OY
        img[Y, row] = (img[Y, row] * .75 + hx('#ffd98a') * .25).astype(int)
        img[Y, edge & row & (cx < FX)] = hx('#ffe9b0')
        img[Y, edge & row & (cx > FX)] = hx('#9a6a2c')
    img[41 + OY, np.abs(cx - FX) <= 4] = hx('#c9a86a')   # chimney lip
    fd = ((xx - FX) / 2.2) ** 2 + ((yy - 57) / 4.2) ** 2
    tip = (np.abs(xx - FX) < 1) & (yy >= 50) & (yy < 54)
    img[(fd < 1) | tip] = hx('#f08a2a')
    img[(fd < .55) | (tip & (yy >= 52))] = hx('#ffd36a')
    img[((xx - FX) / 1.1) ** 2 + ((yy - 58) / 2.2) ** 2 < 1] = hx('#fff7dc')
    img[(np.abs(xx - FX) < 1) & (yy >= 60) & (yy <= 61)] = hx('#3a6aa0')   # blue root of the flame
    # vignette for the round crop
    v = np.clip(1.15 - (np.hypot(gx - N / 2, gy - N / 2) / (N * .522)) ** 3, 0, 1)
    return (img * (np.floor(v * 5 + bay) / 5)[..., None]).astype(np.uint8)


def finish(img, S):
    big = Image.fromarray(img).resize((img.shape[1] * S, img.shape[0] * S), Image.NEAREST)
    glow = big.point(lambda p: max(0, p - 120) * 2).filter(ImageFilter.GaussianBlur(40))
    return ImageChops.add(big, glow.point(lambda p: int(p * .55)))


def title(out, lines, size, y0, gap):
    """Bone-white title in the film's font, a dark halo behind it, a thin dried-blood rule under it."""
    W = out.width
    f = ImageFont.truetype(FONT, size)
    layer = Image.new('L', out.size, 0); d = ImageDraw.Draw(layer)
    ys = []
    for i, t in enumerate(lines):
        t = ' '.join(t)  # letter-spaced
        x0, t0, x1, t1 = d.textbbox((0, 0), t, font=f)
        y = y0 + i * gap
        d.text(((W - (x1 - x0)) / 2 - x0, y - t0), t, font=f, fill=255)
        ys.append(y + (t1 - t0))
    halo = layer.filter(ImageFilter.GaussianBlur(22)).point(lambda p: min(255, p * 3))
    out.paste(Image.new('RGB', out.size, (0, 0, 0)), (0, 0), halo.point(lambda p: int(p * .8)))
    shadow = layer.filter(ImageFilter.GaussianBlur(4))
    out.paste(Image.new('RGB', out.size, (0, 0, 0)), (0, 6), shadow)
    out.paste(Image.new('RGB', out.size, (233, 228, 214)), (0, 0), layer)
    ImageDraw.Draw(out).rectangle((W / 2 - 60, ys[-1] + 26, W / 2 + 60, ys[-1] + 30), fill=(150, 26, 20))
    return out


def save(out, name):
    out.save(os.path.join(HERE, name + '.png'))
    m = Image.new('L', out.size, 0); ImageDraw.Draw(m).ellipse((0, 0, out.width - 1, out.height - 1), fill=255)
    bg = Image.new('RGB', out.size, (22, 24, 35)); bg.paste(out, (0, 0), m)
    bg.resize((360, 360), Image.LANCZOS).save(os.path.join(HERE, name + '-preview.png'))
    bg.resize((110, 110), Image.LANCZOS).save(os.path.join(HERE, name + '-preview-kecil.png'))


save(finish(scene(90, 0, 0), 12), 'foto-profil')
save(title(finish(scene(108, 9, 22), 10), ['ARSIP', 'SERAM'], 128, 148, 128), 'foto-profil-arsip-seram')
print('ok')
