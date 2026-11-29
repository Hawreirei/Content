"""World 1 — Python (Pillow + NumPy): hand-drawn watercolour & pencil on paper.

Lines "boil" (redrawn every 3 frames, cycling 3 drawings) like hand animation.
Run: python3 python/world.py  -> out/python/f_0000.png ...
"""
import math, os, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, ROOT)
from timing import W, H, FPS, N, GROUND, CH, char_state  # noqa: E402

S = 2                      # supersample
SW, SH = W * S, H * S
OUT = os.path.join(ROOT, "out", "python")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(3)


def lowfreq(gw, gh, seed):
    r = np.random.default_rng(seed).random((gh, gw)).astype(np.float32)
    im = Image.fromarray((r * 255).astype(np.uint8)).resize((SW, SH), Image.BICUBIC)
    return np.asarray(im, np.float32) / 255


# ---------------------------------------------------------------- paper
paper = np.ones((SH, SW, 3), np.float32) * np.array([0.965, 0.935, 0.87], np.float32)
grain = rng.normal(0, 0.025, (SH, SW)).astype(np.float32)
blot = lowfreq(18, 8, 1) - 0.5
paper *= (1 + grain[..., None] + 0.05 * blot[..., None])
NOISE = [lowfreq(40, 16, s) for s in range(6)]


def hexc(h):
    h = h.lstrip("#")
    return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)


def wobble(pts, seed, amp=2.2, closed=True):
    """Resample polyline and add smooth hand jitter."""
    pts = list(pts)
    if closed:
        pts = pts + [pts[0]]
    out = []
    r = random.Random(seed)
    ph = [r.uniform(0, 6.28) for _ in range(4)]
    acc = 0
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        d = math.hypot(x1 - x0, y1 - y0)
        n = max(1, int(d / (5 * S)))
        for i in range(n):
            t = i / n
            acc += d / n
            a = acc / (40 * S)
            jx = math.sin(a * 1.3 + ph[0]) + 0.5 * math.sin(a * 3.1 + ph[1])
            jy = math.sin(a * 1.7 + ph[2]) + 0.5 * math.sin(a * 2.9 + ph[3])
            out.append((x0 + (x1 - x0) * t + jx * amp * S, y0 + (y1 - y0) * t + jy * amp * S))
    if not closed:
        out.append(pts[-1])
    return out


def ellipse_pts(cx, cy, rx, ry, n=48, rot=0.0):
    c, s = math.cos(rot), math.sin(rot)
    pts = []
    for i in range(n):
        a = 2 * math.pi * i / n
        x, y = rx * math.cos(a), ry * math.sin(a)
        pts.append((cx + x * c - y * s, cy + x * s + y * c))
    return pts


def pencil(layer, pts, seed, color=(60, 55, 70), width=2.2, closed=True, amp=2.0, alpha=210):
    d = ImageDraw.Draw(layer)
    for k in range(2):
        p = wobble(pts, seed * 7 + k, amp=amp, closed=closed)
        d.line(p, fill=(*color, alpha - 60 * k), width=max(1, int(width * S - k)), joint="curve")


def wash(canvas, polys, color, seed, strength=0.85, edge=0.45, blur=3, knock=True):
    """Watercolour fill: multiply-blend pigment with granulation + darker edges."""
    m = Image.new("L", (SW, SH), 0)
    d = ImageDraw.Draw(m)
    for p in polys:
        d.polygon(wobble(p, seed, amp=2.5), fill=255)
    m = m.filter(ImageFilter.GaussianBlur(blur * S))
    a = np.asarray(m, np.float32) / 255
    inner = np.asarray(m.filter(ImageFilter.GaussianBlur(9 * S)), np.float32) / 255
    rim = np.clip(a - inner, 0, 1) * 2.2
    nz = NOISE[seed % len(NOISE)]
    alpha = np.clip(a * (strength * (0.78 + 0.35 * nz)) + rim * edge, 0, 1)[..., None]
    col = hexc(color)
    if knock:  # fresh paper under the pigment so washes don't turn muddy
        k = np.clip(a * 1.2, 0, 1)[..., None]
        canvas[:] = canvas * (1 - k) + paper * k
    canvas *= 1 - alpha * (1 - col)


def comp(canvas, layer):
    a = np.asarray(layer, np.float32) / 255
    al = a[..., 3:4]
    canvas[:] = canvas * (1 - al) + a[..., :3] * al


# ---------------------------------------------------------------- scenery
def hill_poly(base, amp, freq, phase, y0):
    pts = [(0, SH)]
    for i in range(0, 61):
        x = SW * i / 60
        y = (base + amp * math.sin(i / 60 * freq * 2 * math.pi + phase)
             + amp * 0.4 * math.sin(i / 60 * freq * 5.3 + phase * 2)) * SH
        pts.append((x, y))
    pts.append((SW, SH))
    return pts


HILL_BACK = hill_poly(0.50, 0.06, 1.2, 0.6, 0)
HILL_MID = hill_poly(0.62, 0.05, 1.7, 2.2, 0)
GROUND_P = [(0, GROUND * SH - 14 * S)] + [(SW * i / 30, (GROUND - 0.035 + 0.01 * math.sin(i * 0.7)) * SH) for i in range(31)] + [(SW, SH), (0, SH)]
random.seed(5)
TUFTS = [(random.uniform(0, SW), random.uniform(GROUND * SH + 6 * S, SH - 6 * S)) for _ in range(70)]
FLOWERS = [(random.uniform(0, SW), random.uniform(0.66 * SH, SH - 8 * S), random.choice(["#e8a33c", "#e06a8e", "#ffffff", "#8a7fd6"]))
           for _ in range(46)]
TREES = [(0.12, 0.56, 1.0), (0.34, 0.50, 0.75), (0.71, 0.53, 0.9), (0.9, 0.49, 0.7)]


def background(v):
    """Static scenery, drawing variant v (0..2) for line boil."""
    c = paper.copy()
    sky = [[(0, 0), (SW, 0), (SW, 0.62 * SH), (0, 0.66 * SH)]]
    wash(c, sky, "#a8d0ee", 10 + v, strength=0.6, edge=0.1, blur=14, knock=False)
    # sun
    sx, sy = 0.86 * SW, 0.22 * SH
    wash(c, [ellipse_pts(sx, sy, 34 * S, 34 * S)], "#ffd256", 20 + v, strength=0.9, edge=0.5)
    wash(c, [HILL_BACK], "#b9dc96", 30 + v, strength=0.75)
    wash(c, [HILL_MID], "#9ccc72", 40 + v, strength=0.75)
    for (tx, ty, s) in TREES:
        x, y = tx * SW, ty * SH
        wash(c, [[(x - 5 * S * s, y), (x + 5 * S * s, y), (x + 4 * S * s, y - 40 * S * s), (x - 4 * S * s, y - 40 * S * s)]],
             "#9b7653", 50 + v, strength=0.9)
        wash(c, [ellipse_pts(x, y - 62 * S * s, 30 * S * s, 34 * S * s)], "#6fae4c", 60 + v, strength=0.8)
    wash(c, [GROUND_P], "#86c25a", 70 + v, strength=0.7)
    # path: lighter strip
    path = [(0, (GROUND - 0.015) * SH), (SW, (GROUND - 0.02) * SH), (SW, (GROUND + 0.045) * SH), (0, (GROUND + 0.05) * SH)]
    wash(c, [path], "#ecd9a8", 80 + v, strength=0.75, edge=0.3)
    L = Image.new("RGBA", (SW, SH), (0, 0, 0, 0))
    seed = 100 + v * 31
    for i in range(14):  # sun rays scribbles
        a = i / 14 * 2 * math.pi
        pencil(L, [(sx + math.cos(a) * 46 * S, sy + math.sin(a) * 46 * S), (sx + math.cos(a) * 64 * S, sy + math.sin(a) * 64 * S)],
               seed + i, color=(200, 140, 40), width=2, closed=False, amp=1)
    pencil(L, ellipse_pts(sx, sy, 34 * S, 34 * S), seed, color=(190, 130, 40), width=2)
    pencil(L, HILL_BACK[1:-1], seed + 1, closed=False)
    pencil(L, HILL_MID[1:-1], seed + 2, closed=False)
    for j, (tx, ty, s) in enumerate(TREES):
        x, y = tx * SW, ty * SH
        pencil(L, [(x - 4 * S * s, y), (x - 4 * S * s, y - 34 * S * s)], seed + 3 + j, closed=False, width=1.8)
        pencil(L, [(x + 4 * S * s, y), (x + 4 * S * s, y - 34 * S * s)], seed + 13 + j, closed=False, width=1.8)
        pencil(L, ellipse_pts(x, y - 62 * S * s, 30 * S * s, 34 * S * s, n=40), seed + 23 + j)
        r = random.Random(j + v * 9)
        for _ in range(5):  # leaf hatching
            hx, hy = x + r.uniform(-18, 14) * S * s, y - r.uniform(48, 80) * S * s
            pencil(L, [(hx, hy), (hx + 10 * S * s, hy - 7 * S * s)], seed + r.randint(0, 999), closed=False, width=1.4, alpha=150)
    pencil(L, GROUND_P[1:-2], seed + 4, closed=False)
    d = ImageDraw.Draw(L)
    for i, (x, y) in enumerate(TUFTS):
        r = random.Random(i * 3 + v)
        for k in range(3):
            dx = (k - 1) * 4 * S
            d.line([(x + dx, y), (x + dx * 1.8 + r.uniform(-2, 2) * S, y - r.uniform(9, 16) * S)], fill=(70, 110, 55, 190), width=2 * S - 1)
    for i, (x, y, col) in enumerate(FLOWERS):
        r = random.Random(i + v * 50)
        x += r.uniform(-1, 1) * S
        d.ellipse([x - 4 * S, y - 4 * S, x + 4 * S, y + 4 * S], fill=(*[int(255 * q) for q in hexc(col)], 230),
                  outline=(80, 70, 80, 180), width=S)
        d.ellipse([x - 1.4 * S, y - 1.4 * S, x + 1.4 * S, y + 1.4 * S], fill=(230, 170, 50, 255))
    comp(c, L)
    return c


CLOUDS = [(0.10, 0.20, 1.0), (0.42, 0.13, 1.25), (0.70, 0.30, 0.85), (1.02, 0.17, 1.1)]
CLOUD_BLOBS = [(-1.0, 0.25, 0.55), (-0.45, -0.1, 0.75), (0.2, -0.25, 0.9), (0.85, 0.05, 0.65), (0.25, 0.3, 0.7), (-0.4, 0.35, 0.6)]


def draw_clouds(c, t, v):
    L = Image.new("RGBA", (SW, SH), (0, 0, 0, 0))
    F = Image.new("RGBA", (SW, SH), (0, 0, 0, 0))
    df = ImageDraw.Draw(F)
    span = SW * 1.3
    for i, (cx, cy, s) in enumerate(CLOUDS):
        x = ((cx * SW - t * 14 * S * (1 + 0.2 * i)) % span) - 0.15 * SW
        y = cy * SH
        R = 34 * S * s
        for j, (bx, by, br) in enumerate(CLOUD_BLOBS):
            pts = ellipse_pts(x + bx * R * 1.3, y + by * R, br * R, br * R * 0.85, n=36)
            pencil(L, pts, 300 + i * 20 + j + v * 7, color=(90, 110, 140), width=2.2)
        for j, (bx, by, br) in enumerate(CLOUD_BLOBS):
            pts = wobble(ellipse_pts(x + bx * R * 1.3, y + by * R, br * R - 3 * S, br * R * 0.85 - 3 * S, n=36), 300 + i * 20 + j + v * 7)
            df.polygon(pts, fill=(253, 252, 248, 255))
        # blue-grey shade wash on the bottom
        df.ellipse([x - R * 0.9, y + R * 0.3, x + R * 1.1, y + R * 0.62], fill=(228, 236, 246, 255))
    comp(c, L)
    comp(c, F.filter(ImageFilter.GaussianBlur(1.2 * S)))


def draw_oren(c, t, v, st):
    r = CH * H * 0.38 * S
    gy = GROUND * SH + 8 * S
    ph = st["phase"]
    bob = abs(math.sin(ph)) * 0.08 * r if st["moving"] else 0
    hop = st["hop"] * CH * H * S
    x = st["x"] * SW
    by = gy - 0.2 * r - r * 1.05 - bob - hop
    look = 0.22 * r if st["moving"] else 0
    seed = 500 + v * 13
    sq = 1 + 0.07 * st["hop"]
    rx, ry = r / math.sqrt(sq), r * 1.05 * sq
    L = Image.new("RGBA", (SW, SH), (0, 0, 0, 0))
    d = ImageDraw.Draw(L)
    # feet
    feet = []
    for i in (0, 1):
        s = math.sin(ph + i * math.pi) if st["moving"] else 0
        fx = x + (i - 0.5) * 0.55 * r + s * 0.35 * r
        fy = gy - max(0, s) * 0.25 * r - hop
        feet.append(ellipse_pts(fx, fy - 0.12 * r, 0.24 * r, 0.14 * r, n=24))
    # arms
    arms = []
    for i, sx in enumerate((-1, 1)):
        if sx == 1 and st["wave"] > 0:
            a = -2.2 * st["wave"] + math.sin(t * 14) * 0.35 * st["wave"]
        else:
            a = (math.sin(ph + i * math.pi) * 0.5 if st["moving"] else 0)
        ax, ay = x + sx * rx * 0.95, by + 0.15 * r
        ex, ey = ax + sx * math.sin(-a * sx) * 0.0 + sx * 0.3 * r * math.cos(a + math.pi / 2.6) , ay + 0.3 * r * math.sin(a + math.pi / 2.6)
        arms.append(ellipse_pts((ax + ex) / 2, (ay + ey) / 2, 0.2 * r, 0.12 * r, n=20, rot=math.atan2(ey - ay, ex - ax)))
    body = ellipse_pts(x, by, rx, ry, n=56)
    wash(c, feet, "#5a4236", 600 + v, strength=0.95, edge=0.3, blur=1)
    wash(c, arms + [body], "#ff8a33", 610 + v, strength=0.92, edge=0.5, blur=1.5)
    for f in feet:
        pencil(L, f, seed + 1, width=2)
    for a in arms:
        pencil(L, a, seed + 2, width=2)
    pencil(L, body, seed + 3, width=2.6, amp=1.6)
    # face
    for sx in (-1, 1):
        ex, ey = x + look + sx * 0.32 * r, by - 0.08 * r
        d.ellipse([ex - 0.11 * r, ey - 0.16 * r, ex + 0.11 * r, ey + 0.16 * r], fill=(40, 35, 45, 255))
        d.ellipse([ex - 0.02 * r, ey - 0.12 * r, ex + 0.06 * r, ey - 0.04 * r], fill=(255, 255, 255, 255))
        d.ellipse([ex - 0.16 * r + sx * 0.1 * r, ey + 0.2 * r, ex + 0.12 * r + sx * 0.1 * r, ey + 0.32 * r], fill=(240, 110, 110, 120))
    mx = x + look
    d.arc([mx - 0.12 * r, by + 0.08 * r, mx + 0.12 * r, by + 0.26 * r], 20, 160, fill=(60, 40, 40, 230), width=2 * S)
    # sprout
    top = by - ry
    sway = math.sin(t * 5) * 0.06 * r
    pencil(L, [(x, top), (x + sway, top - 0.4 * r)], seed + 5, color=(60, 110, 50), width=2.4, closed=False, amp=0.6)
    leaf = ellipse_pts(x + sway + 0.22 * r, top - 0.45 * r, 0.24 * r, 0.11 * r, n=24, rot=-0.45)
    wash(c, [leaf], "#6fc04a", 640 + v, strength=0.95, blur=1)
    pencil(L, leaf, seed + 6, color=(60, 110, 50), width=1.8)
    # little motion dashes when walking
    if st["moving"]:
        for k in range(3):
            yy = by + (k - 1) * 0.35 * r
            pencil(L, [(x - rx - 0.4 * r - k * 4 * S, yy), (x - rx - 0.9 * r - k * 4 * S, yy)], seed + 7 + k,
                   width=1.6, closed=False, amp=0.6, alpha=150)
    comp(c, L)


def main():
    bgs = [background(v) for v in range(3)]
    for f in range(N):
        t = f / FPS
        v = (f // 3) % 3
        c = bgs[v].copy()
        draw_clouds(c, t, v)
        st = char_state(t, 0)
        if st["present"]:
            draw_oren(c, t, v, st)
        img = Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).resize((W, H), Image.LANCZOS)
        img.save(os.path.join(OUT, f"f_{f:04d}.png"))
        if f % 60 == 0:
            print("python frame", f, flush=True)


if __name__ == "__main__":
    if len(sys.argv) > 1:  # preview single frame
        f = int(sys.argv[1]); t = f / FPS; v = (f // 3) % 3
        c = background(v); draw_clouds(c, t, v)
        st = char_state(t, 0)
        if st["present"]:
            draw_oren(c, t, v, st)
        Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).resize((W, H), Image.LANCZOS).save(os.path.join(ROOT, "out", "test", f"py_{f}.png"))
    else:
        main()
