"""Kamar Kaset, versi 30 detik: panggung 3D, 128 BPM x 64 ketukan. python3 film30.py [--at 1,5.5] [--strip]  (jalankan prep.py dulu)"""
import os, sys; os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, "../../masking-style/engine")
from math import pi, sin
from concurrent.futures import ThreadPoolExecutor
import cv2, numpy as np
import music
from stage import Cut, Movie, Room, Stage
import build   # poligon barang, layar TV, dan piringan hitam yang sama dengan versi 15 detik

BPM, BEATS = 128, 64
CAT = {"merah": None, "toska": "#12b5b0", "kuning": "#f2a81d", "ungu": "#8a4be0", "hijau": "#35b24a", "biru": "#2b62f0", "pink": "#ff5fa2"}
FOOT = {1: (.56, .985), 2: (.50, .955), 3: (.52, .99), 4: (.52, .99), 5: (.53, .985), 6: (.47, .975), 7: (.54, .94), 8: (.50, 1.), 9: (.47, 1.), 10: (.50, .935), 11: (.52, .985), 12: (.53, .945)}
FACE = {1: (.46, .46), 2: (.47, .42), 3: (.50, .42), 4: (.50, .42), 5: (.50, .42), 6: (.47, .42), 7: (.48, .45), 8: (.52, .44), 9: (.52, .42), 10: (.50, .47), 11: (.52, .44), 12: (.50, .46)}

# ---- alat gerak
expo = lambda u: 1 - 2 ** (-10 * np.clip(u, 0, 1)) if u < 1 else 1.
smooth = lambda u: (lambda t: t * t * (3 - 2 * t))(np.clip(u, 0, 1))
bob = lambda b, h=.012: h * abs(sin(pi * b))                       # lompat kecil, mendarat di ketukan
pop = lambda b, at: 1 + .16 * np.exp(-max(0, b - at) * 9)          # muncul sedikit kebesaran lalu mengendap

def keys(b, first, *ks):
    """kamera pindah cepat TEPAT di ketukan lalu mengendap: (ketukan, lama, kamera)"""
    cur = dict(first)
    for at, d, to in ks:
        if b < at: break
        e = expo((b - at) / d); new = dict(cur)
        for k, v in to.items():
            a = cur.get(k, {"zoom": 1, "roll": 0, "c": (.5, .5), "t": (0, 0, 0)}.get(k))
            new[k] = a * (v / a) ** e if k == "zoom" else tuple(np.array(a) + (np.array(v) - np.array(a)) * e) if np.ndim(v) else a + (v - a) * e
        cur = new
    return cur

def org(i, x=None, y=None, z=1., b=None, at=0, h=.012, **k):
    f = FOOT[i]; return {"cut": i, "foot": f, "at": (f[0] if x is None else x, f[1] if y is None else y), "z": z * (pop(b, at) if at else 1), "hop": bob(b, h) if b is not None else 0, **k}
X = lambda s: (s * 1080 + 99.6) / 1279     # x layar 9:16 -> x foto
Zf = lambda i: ROOM.depth(*FOOT[i])
aim = lambda i, dy=0.: (FACE[i][0], FACE[i][1] + dy, Zf(i))

# ---- 1. pembuka: maju pelan, lalu dua sentakan
B0 = 2 * BPM / 1800
def s1(b):
    cam = keys(b, {"zoom": 1., "look": (.5, .5, Zf(12))}, (2, .5, {"zoom": 1.75, "look": (.37, .49, Zf(12)), "roll": -8}), (3, .5, {"zoom": 1.75, "look": (.55, .48, Zf(12)), "roll": 8}), (3.72, .5, {"look": (.22, .38, Zf(12)), "roll": 0}))
    cam["t"] = (.05 * smooth((b - B0) / 3), 0, .11 * smooth((b - B0) / 2.2)); return {"room": "merah", "cam": cam, "items": [org(12, b=b - B0, h=.006)]}

# ---- 2. terbang di antara barang, bertemu versi mini
MINI = [(5, 11, .108, .377, .135), (6.5, 9, .60, .314, .15), (8.5, 2, .80, .392, .17), (10, 12, .61, .496, .135), (11, 7, .808, .668, .25), (11.5, 3, .357, .354, .155), (12, 5, .183, .676, .25), (12.5, 6, .385, .89, .40), (13, 10, .64, .905, .42)]
def s2(b):
    cam = keys(b, {"zoom": 1.6, "c": (.36, .36)}, (4, .7, {"zoom": 3., "c": (.180, .318), "roll": 7}), (6, .6, {"zoom": 2.9, "c": (.595, .315), "roll": -5}), (8, .6, {"zoom": 2.6, "c": (.80, .385), "roll": 6}),
               (10, .6, {"zoom": 2.9, "c": (.61, .475), "roll": -4}), (11, .6, {"zoom": 2.3, "c": (.72, .60), "roll": 5}), (12, .8, {"zoom": 1.04, "c": (.5, .5), "roll": 0}))
    u = b % 2; cam["zoom"] *= 1 + .02 * u; cam["t"] = (.05 * sin(b * pi / 4) * (1 - smooth((b - 13) / 1)), 0, .03 * smooth(b - 4) * (1 - smooth(b - 13)))
    if b >= 14: cam = ST.dive(cam, smooth((b - 14) / 2) ** 1.15 if b < 16 else 1.)
    tv = None if b < 6 else "noise" if b < 6.5 or 12 <= b < 12.5 else {"room": "pink", "cam": {"zoom": 1.15, "c": (.5, .56), "roll": 6 * sin(b * pi / 2)}, "items": [org(10, b=b)]} if b < 12.5 else s3(max(b, 16.))
    return {"room": "merah", "dim": .72, "cam": cam, "tv": tv, "items": [org(i, x, y, z, b=b + (k % 2) * .5, at=at, h=.02) for k, (at, i, x, y, z) in enumerate(MINI) if b >= at]}

# ---- 3. drop: mengitari kalian sambil pose dan cat berganti
D3 = [(16, 3, "toska"), (17, 4, "kuning"), (18, 5, "ungu"), (19, 6, "hijau"), (20, 9, "pink"), (21, 5, "biru"), (22, 4, "toska"), (23, 3, "kuning")]
def s3(b):
    at, i, room = [d for d in D3 if d[0] <= b + 1e-6][-1]; u = b - at
    if b < 20: a = smooth((b - 16) / 4); cam = {"zoom": 1.12 + .10 * np.exp(-u * 6) * (b >= 17), "t": (-.20 + .40 * a, -.05 * sin(pi * a), .06 * sin(pi * a)), "look": (.5, .56, .66), "roll": 5 * sin(pi * (a - .5))}
    elif i == 9: cam = {"zoom": 1.75 + .12 * u, "look": aim(9, .03), "roll": 9 - 4 * u, "t": (.14 - .08 * u, 0, .05)}
    elif room == "biru": cam = {"zoom": 1.22 + .1 * u, "look": (.5, .55, .66), "roll": -9 + 4 * u, "t": (-.10, .12 - .06 * u, 0)}
    elif i == 4: cam = {"zoom": 2.3 - .25 * u, "look": aim(4), "roll": 4, "t": (.10 * u, 0, .10)}
    else: u = min(u, 1.); cam = {"zoom": 1.5 - .3 * smooth(u), "look": (.5, .52, .66), "roll": 360 * smooth(u / .92), "t": (0, 0, .05)}
    return {"room": room, "cam": cam, "items": [org(i, b=b, h=.008)], "dim": 1 - .55 * smooth((b - 24) / .3), "flash": .55 * np.exp(-(b - 16) * 9) if b >= 16.04 and b < 17 else 0}

# ---- 4. layar terbagi
def close(i, room, b, zoom=1.5, dy=0., roll=0, **k): return {"room": room, "cam": {"zoom": zoom, "look": aim(i, dy), "roll": roll, "t": (.10 * sin(b * pi / 4 + i), 0, .04)}, "items": [org(i, b=b, h=.008)], "vignette": .3, **k}
PITA = [[(24, 7, "biru"), (26, 12, "hijau")], [(24.5, 11, "pink"), (26.5, 5, "merah")], [(25, 8, "kuning"), (27, 1, "toska")]]
KOTAK = [(3, "kuning"), (6, "biru"), (11, "pink"), (9, "toska")]
def s4(b):
    g = .006
    if b < 28:
        P = []
        for r, seq in enumerate(PITA):
            now = [q for q in seq if q[0] <= b + 1e-6]
            if not now: continue
            at, i, room = now[-1]; dx = (1 - expo((b - at) / .45)) * (1 if r % 2 else -1)
            if len(now) > 1 and abs(dx) > .002: P.append(((dx - np.sign(dx), r / 3 + g, dx - np.sign(dx) + 1, (r + 1) / 3 - g), close(now[-2][1], now[-2][2], b, 1.25, .02)))
            P.append(((dx, r / 3 + g, dx + 1, (r + 1) / 3 - g), close(i, room, b, 1.25, .02)))
        return {"cam": {}, "panels": P, "under": s3(b) if b < 25.5 else None}
    k = int(b - 28 + 1e-6); e = smooth((b - 31) / 1.) if b >= 31 else 0; P = []
    for q in range(4):
        i, room = KOTAK[(q + k) % 4]; x, y = q % 2, q // 2; cell = np.array([x / 2 + g, y / 2 + g * .6, (x + 1) / 2 - g, (y + 1) / 2 - g * .6]); z = 1 + .1 * np.exp(-(b - 28 - k) * 8)
        if q == 3 and k == 3: cell = cell + (np.array([0, 0, 1, 1.]) - cell) * e; P.append((tuple(cell), s5(max(b, 32.), 1 + (1 - e) * -.25)))
        else: P.append((tuple(cell), close(i, room, b, .92 * z, .03, roll=(-5, 5, 5, -5)[q])))
    return {"cam": {}, "panels": P}

# ---- 5. napas: vertigo (kamera maju, lensa mundur)
def s5(b, m=1.):
    if b < 37:
        tz = .26 - .81 * smooth((b - 32) / 4.8); Z = Zf(2); return {"room": "merah", "dim": .40, "vignette": .8, "cam": {"zoom": m * 1.3 * (Z - tz) / Z, "look": (.49, .50, Z), "t": (0, 0, tz)},
            "items": [org(2)], "spot": [{"at": (.5, .42), "r": .20, "gain": [1.5 + .5 * sin(b * pi), 1.0, .7]}]}
    a = (b - 37) / 3; return {"room": "biru", "dim": .62, "vignette": .7, "cam": {"zoom": 1.75 - .15 * a, "look": aim(1, .02), "t": (-.16 + .30 * smooth(a), 0, .05), "roll": -5 + 8 * a}, "items": [org(1)]}

# ---- 6-7. ruangan terisi, lalu pesta
RAMAI = [(10, .50, .80, .46), (4, .30, .81, .56), (5, .72, .81, .56), (3, .50, .84, .62), (9, .15, .92, .70), (6, .87, .93, .70), (11, .50, .98, .74), (2, .24, 1.09, .84), (8, .80, 1.12, .86), (7, .10, 1.24, .95), (1, .80, 1.28, .95), (12, .47, 1.27, .98)]
MASUK = [40, 41, 42, 43] + [44 + .5 * k for k in range(8)]
def crowd(b, h): return [org(i, X(x), y, z, b=b + (k % 2) * .5, at=MASUK[k], h=h, bright=min(1., .80 + .20 * z / .7)) for k, (i, x, y, z) in enumerate(RAMAI) if b >= MASUK[k]]
def s6(b):
    a = (b - 40) / 8; j = .004 * max(0, a - .5) * 2; cam = {"zoom": 1.45 - .40 * smooth(a * 1.05), "c": (.5 + j * sin(b * 23), .60 - .08 * smooth(a) + j * sin(b * 31)), "roll": -6 + 12 * a, "t": (-.13 + .24 * smooth(a), 0, 0)}
    return {"room": "biru", "dim": .62 + .38 * a, "cam": cam, "items": crowd(b, .012)}
WARNA = ["kuning", "toska", "pink", "ungu", "hijau", "biru", "kuning", "pink"]
def s7(b):
    cam = keys(b, {"zoom": 1.05, "c": (.5, .52), "roll": 6}, (49, .5, {"zoom": 1.15, "roll": -6}), (50, .5, {"zoom": 2., "c": (.36, .55), "roll": 7}), (51, .5, {"zoom": 1.9, "c": (.68, .55), "roll": -7}), (52, .4, {"zoom": 1.5, "c": (.5, .54), "roll": 0}),
               (53, .5, {"zoom": 2.2, "c": (.50, .74)}), (54, .6, {"zoom": 1.05, "c": (.5, .52), "roll": -5}), (55, .5, {"zoom": 1.25, "roll": 6}))
    if 52 <= b < 53: cam["roll"] += 360 * smooth((b - 52) / .9)
    cam["t"] = (.17 * sin((b - 48) * pi / 2), 0, .03 * abs(sin((b - 48) * pi / 2))); return {"room": WARNA[int(b - 48 + 1e-6)], "cam": cam, "items": crowd(b, .035), "flash": .6 * np.exp(-(b - 48) * 9) if b < 49 else 0}

# ---- 8. empat potret cepat; 9. masuk TV = kembali ke bingkai pertama
D8 = [(8, "pink", 1.5, -8), (9, "ungu", 1.6, 8), (11, "hijau", 1.7, -8), (6, "toska", 1.6, 8)]
def s8(b):
    k = int(b - 56 + 1e-6); i, room, z, r = D8[k]; u = b - 56 - k; s = close(i, room, b, z * (1.45 - .45 * expo(u / .5)) + .08 * u, .03, r * (1 - .5 * u)); s["cam"]["t"] = (.14 * (u - .5) * (1 if k % 2 else -1), 0, .06); return s
def s9(b):
    cam = {"zoom": 1.12, "c": (.5, .54), "roll": 0, "t": (.10 * (1 - smooth((b - 60) / 1.2)), 0, .05)}; e = np.clip((b - 61) / (64 + B0 - 61), 0, 1)
    if e > 0: cam = ST.dive(cam, float(e ** 2.1 / (e ** 2.1 + (1 - e) ** 2.1)))
    return {"room": "merah", "dim": .8 + .2 * e, "cam": cam, "tv": "noise" if b < 60.5 else AWAL[0], "items": [org(10, b=b, h=.008 * (b < 61))]}

AWAL = [None]
P = "photos/kosong.png"
ROOM = Room(P, vp=(.487, .468), back=(.26, .280, .7355, .790), nopaint=build.barang, discs=[(c, a, t, v * .8) for c, a, t, v in build.DISC])
for n, c in CAT.items(): ROOM.paint(n, c)
with ThreadPoolExecutor(3) as ex: CUTS = dict(zip(FOOT, ex.map(lambda i: Cut(f"photos/p{i:02d}.jpg", f"masks/p{i:02d}.png"), FOOT)))
ST = Stage(ROOM, CUTS, build.tv["poly"], rows=(755 / 2353, 896 / 2353))
FILM = Movie(ST, [(0, s1), (4, s2), (16, s3), (24, s4), (32, s5), (40, s6), (48, s7), (56, s8), (60, s9)], BPM, BEATS)
AWAL[0] = FILM.frame(0).astype(np.float32)

if __name__ == "__main__":
    os.makedirs("out", exist_ok=True); a = sys.argv[1:]
    if a[:1] == ["--at"]:
        for q in a[1].split(","): cv2.imwrite(f"out/f-{q}.jpg", FILM.rgb8(int(round(float(q) * FILM.b)) - 2 if float(q) > .2 else 0)[..., ::-1]); print(q)
    else:
        music.make("out/disco.wav", BPM, BEATS, mood="disco"); FILM.write("out/kamar-kaset-30.mp4", "out/disco.wav"); print("out/kamar-kaset-30.mp4")
