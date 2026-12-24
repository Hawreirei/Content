"""Storyboard 30 detik gaya "Kamar Kaset" untuk foto berapa pun (>= 3): 128 BPM x 64 ketukan = tepat 30 dtk, berputar mulus.
  python3 film.py --lembar        satu still per adegan -> out/lembar.jpg
  python3 film.py --at 5,16.2     still ukuran penuh -> out/f-<ketukan>.jpg
  python3 film.py                 musik + video -> out/<judul>.mp4
Bahan dari stage.json (dibuat tools/panggung.py); "musik": "auto" | nama file | null (bisu). File ini milik proyek: ubah adegannya sesuka hati."""
import json, os, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
def _mesin():   # cari masking-style/engine: MASKING_STYLE, folder di atasnya, atau klon repo di tempat biasa
    d = os.getcwd(); c = [os.environ.get("MASKING_STYLE", "")]
    while d != os.path.dirname(d): c += [os.path.join(d, "masking-style"), d]; d = os.path.dirname(d)
    for p in c + ["/home/user/Content/masking-style", "/home/claude/content/masking-style"]:
        if p and os.path.exists(os.path.join(p, "engine", "stage.py")): return os.path.join(p, "engine")
    raise SystemExit("mesin tidak ketemu: isi MASKING_STYLE=/jalur/ke/masking-style")
sys.path.insert(0, _mesin())
from math import pi, sin
from concurrent.futures import ThreadPoolExecutor
import cv2, numpy as np
import music
from stage import Cut, Movie, Room, Stage

J = json.load(open("stage.json")); Q = J["ruang"]; BPM, BEATS = J["bpm"], 64
FOTO = {k: J["foto"][k] for k in J["urutan"]}; ID = list(FOTO); N = len(ID); B0 = 2 * BPM / 1800
utuh = [i for i in ID if not FOTO[i]["terpotong"]] or ID                       # kaki kelihatan: aman jadi versi mini
P = lambda k: ID[k % N]
WARNA = [f"w{k}" for k in range(len(J["warna"]))]; C = lambda k: WARNA[k % len(WARNA)]

# ---- ukuran tiap foto: kepala, badan, dan seberapa dekat kamera boleh
KAKI = {i: tuple(f["kaki"]) for i, f in FOTO.items()}; KEP = {i: np.array(f["kepala"], float) for i, f in FOTO.items()}
MUKA = {i: tuple(k.mean(0)) for i, k in KEP.items()}; BADAN = {i: max(.2, KAKI[i][1] - MUKA[i][1]) for i in ID}
DEKAT = {i: float(np.clip(1.25 - 1.1 * np.ptp(KEP[i][:, 0]), .6, 1.25) * np.clip(.56 / BADAN[i], .75, 1.6)) for i in ID}   # banyak kepala = mundur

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
    f = KAKI[i]; return {"cut": i, "foot": f, "at": (f[0] if x is None else x, f[1] if y is None else y), "z": z * (pop(b, at) if at else 1), "hop": bob(b, h) * (.3 if FOTO[i]["terpotong"] else 1) if b is not None else 0, **k}
Zf = lambda i: ROOM.depth(*KAKI[i])
aim = lambda i, dy=0.: (MUKA[i][0], MUKA[i][1] + dy, Zf(i))
dada = lambda i, k=.25: (MUKA[i][0], MUKA[i][1] + k * BADAN[i], Zf(i))         # titik di badan: k x (kepala -> kaki)
def close(i, room, b, zoom=1.5, dy=0., roll=0, **k): return {"room": room, "cam": {"zoom": Z1 * max(.92, zoom * DEKAT[i]), "look": aim(i, dy), "roll": roll, "t": (.10 * sin(b * pi / 4 + ID.index(i)), 0, .04)}, "items": [org(i, b=b, h=.008)], "vignette": .3, **k}

# ---- 1. pembuka: maju pelan, lalu dua sentakan ke wajah
def s1(b):
    i = P(0); Z = Zf(i); (ax, ay), (bx, by) = KEP[i][0], KEP[i][-1]; satu = len(KEP[i]) == 1; z = Z1 * 1.75 * np.clip(.56 / BADAN[i], .8, 1.5)
    cam = keys(b, {"zoom": Z1, "look": (.5, .5, Z)}, (2, .5, {"zoom": z, "look": (ax, ay + .03, Z), "roll": -8}), (3, .5, {"zoom": z * (1.35 if satu else 1), "look": (bx, by + .03, Z), "roll": 8}), (3.72, .5, {"zoom": z, "look": (SOROT[0][0] + .04, SOROT[0][1] + .05, Z), "roll": 0}))
    cam["t"] = (.05 * smooth((b - B0) / 3), 0, .11 * smooth((b - B0) / 2.2)); return {"room": "asli", "cam": cam, "items": [org(i, b=b - B0, h=.006)]}

# ---- 2. terbang antar barang, bertemu versi mini, masuk layar
WAKTU = [5, 6.5, 8.5, 10, 11, 11.5, 12, 12.5, 13, 13.25]
def s2(b):
    k = len(SOROT); jam = [4, 6, 8, 10, 11][:k]; cam = {"zoom": Z1 * 1.6, "c": (SOROT[0][0] + .12, SOROT[0][1] + .05)}
    cam = keys(b, cam, *[(at, .65, {"zoom": s[2], "c": s[:2], "roll": (7, -5, 6, -4, 5)[q]}) for q, (at, s) in enumerate(zip(jam, SOROT))], (12, .8, {"zoom": Z1 * 1.04, "c": (.5, .5), "roll": 0}))
    cam["zoom"] *= 1 + .02 * (b % 2); cam["t"] = (.05 * sin(b * pi / 4) * (1 - smooth(b - 13)), 0, .03 * smooth(b - 4) * (1 - smooth(b - 13)))
    if b >= 14: cam = ST.dive(cam, smooth((b - 14) / 2) ** 1.15 if b < 16 else 1.)
    tv = None if b < 6 else "noise" if b < 6.5 or 12 <= b < 12.5 else close(P(1), C(4), b, 1., .06, 6 * sin(b * pi / 2)) if b < 12.5 else s3(max(b, 16.))
    return {"room": "asli", "dim": .72, "cam": cam, "tv": tv, "items": [org(i, x, y, z, b=b + (k % 2) * .5, at=at, h=.02) for k, (at, (i, x, y, z)) in enumerate(zip(WAKTU, MINI)) if b >= at]}

# ---- 3. drop: kamera mengitari, pose dan warna berganti tiap ketukan
def s3(b):
    k = min(7, int(b - 16 + 1e-6)); i = P(1 + k); u = b - 16 - k; d = dada(i)
    if k < 4: a = smooth((b - 16) / 4); cam = {"zoom": Z1 * (1.12 + .10 * np.exp(-u * 6) * (b >= 17)), "t": (-.20 + .40 * a, -.05 * sin(pi * a), .06 * sin(pi * a)), "look": d, "roll": 5 * sin(pi * (a - .5))}
    elif k == 4: cam = {"zoom": Z1 * (1.75 + .12 * u) * DEKAT[i], "look": aim(i, .03), "roll": 9 - 4 * u, "t": (.14 - .08 * u, 0, .05)}
    elif k == 5: cam = {"zoom": Z1 * (1.22 + .1 * u), "look": d, "roll": -9 + 4 * u, "t": (-.10, .12 - .06 * u, 0)}
    elif k == 6: cam = {"zoom": Z1 * (2.2 - .25 * u) * DEKAT[i], "look": aim(i), "roll": 4, "t": (.10 * u, 0, .10)}
    else: u = min(u, 1.); cam = {"zoom": Z1 * (1.5 - .3 * smooth(u)), "look": dada(i, .2), "roll": 360 * smooth(u / .92), "t": (0, 0, .05)}
    return {"room": C(k), "cam": cam, "items": [org(i, b=b, h=.008)], "dim": 1 - .55 * smooth((b - 24) / .3), "flash": .55 * np.exp(-(b - 16) * 9) if 16.04 <= b < 17 else 0}

# ---- 4. layar terbagi: tiga pita, lalu empat kotak
PITA = [[(24, 9, 5), (26, 12, 3)], [(24.5, 10, 4), (26.5, 13, 0)], [(25, 11, 1), (27, 14, 2)]]     # (ketukan, foto ke-, warna ke-)
def s4(b):
    g = .006; out = []
    if b < 28:
        for r, seq in enumerate(PITA):
            now = [q for q in seq if q[0] <= b + 1e-6]
            if not now: continue
            at, i, w = now[-1]; dx = (1 - expo((b - at) / .45)) * (1 if r % 2 else -1); isi = lambda i, w: close(P(i), C(w), b, 1.25, .02)
            if len(now) > 1 and abs(dx) > .002: out.append(((dx - np.sign(dx), r / 3 + g, dx - np.sign(dx) + 1, (r + 1) / 3 - g), isi(*now[-2][1:])))
            out.append(((dx, r / 3 + g, dx + 1, (r + 1) / 3 - g), isi(i, w)))
        return {"cam": {}, "panels": out, "under": s3(b) if b < 25.5 else None}
    k = int(b - 28 + 1e-6); e = smooth(b - 31) if b >= 31 else 0
    for q in range(4):
        n = (q + k) % 4; x, y = q % 2, q // 2; cell = np.array([x / 2 + g, y / 2 + g * .6, (x + 1) / 2 - g, (y + 1) / 2 - g * .6]); z = 1 + .1 * np.exp(-(b - 28 - k) * 8)
        if q == 3 and k == 3: cell = cell + (np.array([0, 0, 1, 1.]) - cell) * e; out.append((tuple(cell), s5(max(b, 32.), 1 + (1 - e) * -.25)))
        else: out.append((tuple(cell), close(P(3 + n), C(1 + n), b, .92 * z, .03, roll=(-5, 5, 5, -5)[q])))
    return {"cam": {}, "panels": out}

# ---- 5. napas: vertigo (orang tetap seukuran, latar menyerbu), lalu wajah dekat
def s5(b, m=1.):
    if b < 37:
        i = P(TENANG[0]); tz = .26 - .81 * smooth((b - 32) / 4.8); Z = Zf(i); return {"room": "asli", "dim": .40, "vignette": .8, "cam": {"zoom": Z1 * m * 1.3 * (Z - tz) / Z, "look": dada(i, .14), "t": (0, 0, tz)},
            "items": [org(i)], "spot": [{"at": MUKA[i], "r": .20, "gain": [1.5 + .5 * sin(b * pi), 1.0, .7]}]}
    i = P(TENANG[1]); a = (b - 37) / 3; return {"room": C(5), "dim": .62, "vignette": .7, "cam": {"zoom": Z1 * (1.75 - .15 * a) * DEKAT[i], "look": aim(i, .02), "t": (-.16 + .30 * smooth(a), 0, .05), "roll": -5 + 8 * a}, "items": [org(i)]}

# ---- 6-7. ruangan terisi, lalu pesta
TEMPAT = [(.50, .83, .46), (.30, .85, .56), (.72, .85, .56), (.50, .88, .62), (.15, .94, .70), (.87, .95, .70), (.50, .98, .74), (.24, 1.09, .84), (.80, 1.12, .86), (.10, 1.24, .95), (.80, 1.28, .95), (.47, 1.27, .98)]   # x layar, y kaki, ukuran; belakang -> depan
MASUK = [40, 41, 42, 43] + [44 + .5 * k for k in range(8)]
def crowd(b, h):
    if N >= 12: seq = sorted(ID[:12], key=lambda i: FOTO[i]["terpotong"])       # yang kakinya terpotong berdiri di depan
    else: seq = [(utuh if k < 7 else ID)[(k * 2 + k // N) % len(utuh if k < 7 else ID)] for k in range(12)]
    return [org(i, xl(x), y, z * np.clip(.56 / BADAN[i], .7, 1.4), b=b + (k % 2) * .5, at=MASUK[k], h=h, bright=min(1., .80 + .20 * z / .7)) for k, (i, (x, y, z)) in enumerate(zip(seq, TEMPAT)) if b >= MASUK[k]]
def s6(b):
    a = (b - 40) / 8; j = .004 * max(0, a - .5) * 2; cam = {"zoom": Z1 * (1.45 - .40 * smooth(a * 1.05)), "c": (.5 + j * sin(b * 23), .60 - .08 * smooth(a) + j * sin(b * 31)), "roll": -6 + 12 * a, "t": (-.13 + .24 * smooth(a), 0, 0)}
    return {"room": C(5), "dim": .62 + .38 * a, "cam": cam, "items": crowd(b, .012)}
def s7(b):
    z = Z1; cam = keys(b, {"zoom": 1.05 * z, "c": (.5, .52), "roll": 6}, (49, .5, {"zoom": 1.15 * z, "roll": -6}), (50, .5, {"zoom": 2. * z, "c": (xl(.33), .55), "roll": 7}), (51, .5, {"zoom": 1.9 * z, "c": (xl(.71), .55), "roll": -7}), (52, .4, {"zoom": 1.5 * z, "c": (.5, .54), "roll": 0}),
               (53, .5, {"zoom": 2.2 * z, "c": (.50, .74)}), (54, .6, {"zoom": 1.05 * z, "c": (.5, .52), "roll": -5}), (55, .5, {"zoom": 1.25 * z, "roll": 6}))
    if 52 <= b < 53: cam["roll"] += 360 * smooth((b - 52) / .9)
    cam["t"] = (.17 * sin((b - 48) * pi / 2), 0, .03 * abs(sin((b - 48) * pi / 2))); return {"room": C(int(b - 48 + 1e-6) + 1), "cam": cam, "items": crowd(b, .035), "flash": .6 * np.exp(-(b - 48) * 9) if b < 49 else 0}

# ---- 8. empat potret cepat; 9. masuk layar = kembali ke bingkai pertama
def s8(b):
    k = int(b - 56 + 1e-6); u = b - 56 - k; s = close(P(5 + k), C(4 - k), b, (1.5, 1.6, 1.7, 1.6)[k] * (1.45 - .45 * expo(u / .5)) + .08 * u, .03, (-8, 8, -8, 8)[k] * (1 - .5 * u)); s["cam"]["t"] = (.14 * (u - .5) * (1 if k % 2 else -1), 0, .06); return s
def s9(b):
    i = P(PENUTUP); cam = {"zoom": Z1 * 1.12, "c": (.5, .54), "roll": 0, "t": (.10 * (1 - smooth((b - 60) / 1.2)), 0, .05)}; e = np.clip((b - 61) / (64 + B0 - 61), 0, 1)
    if e > 0: cam = ST.dive(cam, float(e ** 2.1 / (e ** 2.1 + (1 - e) ** 2.1)))
    return {"room": "asli", "dim": .8 + .2 * e, "cam": cam, "tv": "noise" if b < 60.5 else AWAL[0], "items": [org(i, b=b, h=.008 * (b < 61))]}

# ---- bahan
R0 = cv2.imread("kerja/ruang.png"); H0, W0 = R0.shape[:2]; lebar = W0 * 1920 / H0
Z1 = max(1., 1080 * 1.06 / lebar)                                              # zoom dasar: ruangan sempit diperbesar sampai menutup layar
xl = lambda s: .5 + (s - .5) * 1080 / (lebar * Z1)                             # x layar 0..1 -> x ruangan
LAYAR = Q["layar"] or [[.39, Q["back"][1] + .025], [.61, Q["back"][1] + .025], [.61, Q["back"][1] + .118], [.39, Q["back"][1] + .118]]
layar = np.array(LAYAR, float); tx, ty = layar.mean(0); l, t, r, b_ = Q["back"]
SOROT = [tuple(s) for s in Q["sorot"]] or [(l + .22 * (r - l), t + .35 * (b_ - t), 2.8), (tx, ty, 2.7), (r - .22 * (r - l), t + .35 * (b_ - t), 2.6), (l + .25 * (r - l), t + .65 * (b_ - t), 2.8), (r - .25 * (r - l), t + .65 * (b_ - t), 2.3)]
mini = Q["mini"] or [[tx - .06, layar[:, 1].min(), .11], [tx + .05, layar[:, 1].min(), .11], [.20, .90, .36], [.80, .90, .36], [.36, b_ + .03, .22], [.64, b_ + .03, .22]]
MINI = [(utuh[(k * 2 + 1 + k // len(utuh)) % len(utuh)], x, y, z * float(np.clip(.56 / BADAN[utuh[(k * 2 + 1 + k // len(utuh)) % len(utuh)]], .6, 1.5))) for k, (x, y, z) in enumerate(mini[:len(WAKTU)])]
_t = J.get("tenang", [i for i in ID if i != ID[0]][:2]); TENANG = [ID.index(i) for i in _t]; PENUTUP = ID.index(J.get("penutup", ID[-1]))
poli = lambda q: {"poly": q}; barang = {"minus": [{"any": [poli(q) for q in Q["barang"]]}] + [poli(q) for q in Q["lubang"]] + [poli(LAYAR)]} if Q["barang"] else None
ROOM = Room("kerja/ruang.png", vp=Q["vp"], back=Q["back"], nopaint=barang, discs=[((d[0], d[1]), (d[2], d[3]), d[4], d[5]) for d in Q["piringan"]], gel=Q["cat"] != "dinding")
if Q.get("bingkai_layar") or not Q["layar"]: ROOM.frame(LAYAR)
ROOM.paint("asli")
for w, c in zip(WARNA, J["warna"]): ROOM.paint(w, c)
with ThreadPoolExecutor(3) as ex: CUTS = dict(zip(ID, ex.map(lambda i: Cut(f"kerja/{i}.jpg", f"masks/{i}.png"), ID)))
ST = Stage(ROOM, CUTS, LAYAR)
FILM = Movie(ST, [(0, s1), (4, s2), (16, s3), (24, s4), (32, s5), (40, s6), (48, s7), (56, s8), (60, s9)], BPM, BEATS)
AWAL = [None]; AWAL[0] = FILM.frame(0).astype(np.float32)

if __name__ == "__main__":
    os.makedirs("out", exist_ok=True); a = sys.argv[1:]; still = lambda q: FILM.rgb8(int(round(q * FILM.b)) - 2 if q > .2 else 0)[..., ::-1]
    if a[:1] == ["--at"]:
        for q in a[1].split(","): cv2.imwrite(f"out/f-{q}.jpg", still(float(q))); print(f"out/f-{q}.jpg")
    elif a[:1] == ["--lembar"]:
        T = []
        for q in (0, 2.6, 3.6, 5.6, 7.5, 9.3, 12.8, 15.6, 17.3, 19.3, 20.4, 21.4, 22.4, 25.4, 27.6, 29.3, 31.5, 32.2, 36.5, 38.5, 42.4, 47.6, 49.4, 50.5, 53.5, 56.6, 58.6, 63.):
            im = cv2.resize(still(q), (324, 576), interpolation=cv2.INTER_AREA)
            for c, k in (((0, 0, 0), 5), ((255, 255, 255), 2)): cv2.putText(im, f"{q:g}", (8, 26), 0, .8, c, k, cv2.LINE_AA)
            T.append(im)
        cv2.imwrite("out/lembar.jpg", np.vstack([np.hstack(T[i:i + 7]) for i in range(0, 28, 7)])); print("out/lembar.jpg")
    else:
        lagu = J.get("musik", "auto")
        if lagu == "auto": lagu = "out/musik.wav"; music.make(lagu, BPM, BEATS, mood="disco")
        dst = f"out/{J['judul']}.mp4"; FILM.write(dst, lagu); print(dst)
