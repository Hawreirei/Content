# Profile picture: an oil lamp (teplok) burning in the dark, a pale figure behind it. Pixel art on a 90x90 grid,
# scaled 12x to 1080x1080, with a soft bloom like the film's look. Usage: python3 make_profile.py
import numpy as np, os
from PIL import Image, ImageFilter, ImageChops
N, S = 90, 12
B4 = np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]) / 16.0
yy, xx = np.mgrid[0:N, 0:N].astype(float)
bay = B4[yy.astype(int) % 4, xx.astype(int) % 4]
hx = lambda s: tuple(int(s[i:i+2], 16) for i in (1, 3, 5))
R = {  # material ramps, dark -> light
 'bg':   ['#05090a','#0a1110','#111a16','#1c2219','#30291a','#4d3820','#7a5226'],
 'wood': ['#0b0907','#1e140c','#3a2614','#5e3c1c','#8a5a28','#b98038'],
 'tin':  ['#0d0e0f','#22231f','#45402f','#77674a','#b09a6a','#e6cf96'],
 'skin': ['#0b0f0e','#1d2622','#3c4740','#6f7a6c','#a9ad98','#d8d6c0'],
 'cloth':['#0a0d0d','#1a2120','#36403b','#66705f','#a3a690','#d9d6bf'],
 'hair': ['#020303','#07090a','#101413','#1d221e','#2f2f24'],
 'glass':['#3a2a16','#6e4a20','#b07a30','#e8b45a','#fff0c0'],
}
R = {k: np.array([hx(c) for c in v]) for k, v in R.items()}
FX, FY = 36, 55                          # the flame
d = np.hypot(xx - FX, (yy - FY) * 1.05)
L = np.clip(1.25 * np.exp(-(d / 23.0) ** 1.6), 0, 1)
img = np.zeros((N, N, 3), int)
def paint(mask, mat, v):
    r = R[mat]; n = len(r)
    i = np.clip(np.floor(v * (n - 1) + bay), 0, n - 1).astype(int)
    img[mask] = r[i[mask]]
# background: warm halo in the dark, a little mist
paint(np.ones((N, N), bool), 'bg', np.clip(L * .95 + .05 * np.sin(xx * .21 + yy * .13), 0, 1))
# --- the figure: pale face, long black hair, white cloth, standing behind the lamp on the right
FCX, FCY = 60, 30
fl = np.clip(1.15 * np.exp(-(np.hypot(xx - FX, yy - FY) / 30.0) ** 1.5), 0, 1)
side = np.clip(.55 + .09 * (FCX - xx) + .03 * (yy - FCY), .15, 1)   # lit from the lamp, lower left
cloth = (((xx - FCX) / 15.0) ** 2 + ((yy - 66) / 30.0) ** 2 < 1) & (yy > 39)
paint(cloth, 'cloth', fl * np.clip(.5 + .05 * (FCX - xx), .1, 1) * .9)
hair = (((xx - FCX) / 9.5) ** 2 + ((yy - FCY + 1) / 11.5) ** 2 < 1) | ((np.abs(xx - FCX) < 9 - (yy - 34) * .05) & (yy > 30) & (yy < 58) & (np.abs(xx - FCX) > 3.5))
paint(hair, 'hair', fl * .7)
face = ((xx - FCX) / 5.6) ** 2 + ((yy - FCY - 1.5) / 7.8) ** 2 < 1
paint(face, 'skin', np.clip(fl * side * 1.1, 0, 1))
hairfront = face & (yy < FCY - 3.5) & ((xx - FCX) > -2 + (yy - FCY + 9) * .9)   # a fringe falling across the face
paint(hairfront, 'hair', fl * .5)
for ex in (FCX - 2.5, FCX + 2.5):   # empty eyes in dark sockets
    paint(((xx - ex) / 2.0) ** 2 + ((yy - FCY - .5) / 1.7) ** 2 < 1, 'skin', fl * .35)
    img[(np.abs(xx - ex) < 1.2) & (np.abs(yy - (FCY + .5)) < 1.2)] = hx('#000000')
paint(face & (np.abs(xx - FCX) > 4.2) & (yy > FCY - 4), 'hair', fl * .55)   # hair falling over the sides of the face
# --- the teplok on a plank
plank = (yy >= 76) & (yy <= 78) & (np.abs(xx - FX) < 19)
paint(plank, 'wood', np.clip(L * 1.3 - (yy - 76) * .12, 0, 1))
res = ((xx - FX) / 9.0) ** 2 + ((yy - 71.5) / 4.6) ** 2 < 1
paint(res, 'tin', np.clip(L * .78 - (xx - FX) * .025 + (71 - yy) * .04, 0, 1))
neck = (np.abs(xx - FX) < 3.5) & (yy >= 64) & (yy <= 67)
paint(neck, 'tin', np.clip(L * .85 - (xx - FX) * .05, 0, 1))
gal = (np.abs(xx - FX) < 5.5) & (yy >= 62) & (yy <= 63)            # burner gallery
paint(gal, 'tin', np.clip(L * 1.3, 0, 1))
def chw(y):   # chimney half-width: a bulb that narrows into a neck
    if 52 <= y <= 62: return 5.6 - ((y - 57.5) / 5.5) ** 2 * 1.6
    if 42 <= y < 52: return 3.2
    return -1
for y in range(41, 63):
    w = chw(y)
    if w < 0: continue
    row = np.abs(np.arange(N) - FX) <= w
    edge = np.abs(np.abs(np.arange(N) - FX) - w) < 1.0
    img[y, row] = (img[y, row] * .75 + np.array(hx('#ffd98a')) * .25).astype(int)   # warm tint through the glass
    img[y, edge & row & (np.arange(N) < FX)] = hx('#ffe9b0')            # lit rim
    img[y, edge & row & (np.arange(N) > FX)] = hx('#9a6a2c')
img[41, np.abs(np.arange(N) - FX) <= 4] = hx('#c9a86a')                  # chimney lip
# flame
fd = ((xx - FX) / 2.2) ** 2 + ((yy - 57) / 4.2) ** 2
tip = (np.abs(xx - FX) < 1) & (yy >= 50) & (yy < 54)
img[(fd < 1) | tip] = hx('#f08a2a')
img[(fd < .55) | (tip & (yy >= 52))] = hx('#ffd36a')
img[((xx - FX) / 1.1) ** 2 + ((yy - 58) / 2.2) ** 2 < 1] = hx('#fff7dc')
img[(np.abs(xx - FX) < 1) & (yy >= 60) & (yy <= 61)] = hx('#3a6aa0')     # blue root of the flame
# vignette for the round crop
v = np.clip(1.15 - (np.hypot(xx - 45, yy - 45) / 47) ** 3, 0, 1)
vv = np.floor(v * 5 + bay) / 5
img = (img * np.clip(vv, .0, 1)[..., None]).astype(np.uint8)
big = Image.fromarray(img).resize((N * S, N * S), Image.NEAREST)
# bloom: blur the bright parts and add them back
br = big.point(lambda p: max(0, p - 120) * 2)
glow = br.filter(ImageFilter.GaussianBlur(40))
out = ImageChops.add(big, glow.point(lambda p: int(p * .55)))
out = out.resize((1080, 1080), Image.LANCZOS) if out.size != (1080, 1080) else out
here = os.path.dirname(os.path.abspath(__file__))
out.save(os.path.join(here, 'foto-profil.png'))
# preview: how it looks in TikTok's round crop
m = Image.new('L', out.size, 0); from PIL import ImageDraw; ImageDraw.Draw(m).ellipse((0, 0, 1079, 1079), fill=255)
bg = Image.new('RGB', out.size, (22, 24, 35)); bg.paste(out, (0, 0), m)
bg.resize((360, 360), Image.LANCZOS).save(os.path.join(here, 'preview-bulat.png'))
print('ok')
