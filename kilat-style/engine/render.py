#!/usr/bin/env python3
"""Render edit.json (gaya Kilat) menjadi video.

  python3 render.py <proyek>                 video penuh -> <proyek>/out/video.mp4
  python3 render.py <proyek> --draft         setengah ukuran, ±20 dtk -> out/draf.mp4 (bisa digabung dengan opsi lain)
  python3 render.py <proyek> --sheet         satu still per kejadian -> out/sheet.jpg
  python3 render.py <proyek> --at 2,11,24.5  still ukuran penuh pada beat tertentu
  python3 render.py <proyek> --around 11     12 frame berurutan di sekitar satu beat -> out/around-11.jpg
  python3 render.py <proyek> --masks         semua masker di atas klipnya -> out/masks.jpg
  python3 render.py <proyek> --grades KLIP   semua preset warna untuk satu klip
"""
import argparse, json, multiprocessing as mp, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cv2
import numpy as np
import pejalan, warna
from klip import Clip, soft

CELLS = [(1, 1), (0, 0), (2, 2), (1, 0), (2, 0), (1, 2), (0, 2), (0, 1), (2, 1)]  # urutan muncul: tengah dulu, lalu melompat-lompat
KINDS = ["neg", "bright", "neg", "", "neg", "bright", "bright", "neg", "bright"]
EDGES = [0, .125, .25, .375, .54, .627, .754, .88, 1]; STRIPS = [0, .5, 1, 1.5, 3, 4, 4.5, 5]
warm = np.float32([1, .86, .52]); ice = np.float32([.90, .95, 1.]); glowblue = np.float32([.26, .42, 1.])


def flash(im, kind): return .97 - .95 * im if kind == "neg" else np.clip(im * 1.45 + .04, 0, 1) if kind == "bright" else im
def mix(a, b, m): return a + (b - a) * (m[..., None] if getattr(m, "ndim", 0) == 2 else m)
def ease(x, p=3.): x = float(np.clip(x, 0, 1)); return x ** p / (x ** p + (1 - x) ** p)


def warp(im, c, z, deg):
    M = cv2.getRotationMatrix2D((float(c[0]), float(c[1])), deg, z); return cv2.warpAffine(im, M, (im.shape[1], im.shape[0]), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)


def swirl(im, c, z, deg):
    """blur gerak zoom+putar mengelilingi c: titik c tetap tajam"""
    if abs(z - 1) < .002 and abs(deg) < .05: return im
    for k in range(5): f = .5 ** (k + 1) / 2; im = (warp(im, c, z ** f, deg * f) + warp(im, c, z ** -f, -deg * f)) / 2
    return im


class Film:
    def __init__(self, root, draft=False):
        self.root = root; E = self.E = json.load(open(os.path.join(root, "edit.json"))); self.W, self.H = (v // (2 if draft else 1) // 2 * 2 for v in E.get("size", [1080, 1920])); self.fps = E.get("fps", 24)
        self.b = self.fps * 60 / E["bpm"]; self.off = E.get("offset", 0) * self.fps; self.n = int(round(E["beats"] * self.b)); W, H = self.W, self.H; S = self.S = [dict(s) for s in E["scenes"]]
        for i, s in enumerate(S):
            s["i"] = i; m = s["move"] = {"type": "cut"} | ({"type": s["move"]} if isinstance(s.get("move"), str) else s.get("move", {})); b = s["beat"]; f = self.F(b); k = m["type"]
            if s["clip"] not in E["clips"]: raise SystemExit(f"klip '{s['clip']}' tidak ada di edit.json")
            s["hits"] = [b]; s["on"] = s["full"] = f
            if k == "grid": st = m.get("step", .25); s["hits"] = [b + j * st for j in range(9)]; s["full"] = self.F(b + 8 * st) + 2
            elif k == "build":
                st = m.get("step", .25); bt = b; m["objs"] = []
                for o in m["objects"]:
                    o = dict(o) if isinstance(o, dict) and "mask" in o else {"mask": o}; o.setdefault("beat", bt); bt = o["beat"] + st; m["objs"].append(o)
                full = m.get("full", bt); s["hits"] = [o["beat"] for o in m["objs"]] + [full]; s["full"] = self.F(full)
            elif k == "peel":
                full = m.get("full", max(r[0] for r in m["regions"]) + m.get("step", .25)); s["hits"] = [r[0] for r in m["regions"]] + [full]; s["full"] = self.F(full)
            elif k == "strips":
                m["edges"] = e = m.get("edges", EDGES); m["at"] = a = m.get("beats", STRIPS)
                if len(a) != len(e) - 1: raise SystemExit("strips: jumlah 'beats' harus = jumlah 'edges' - 1")
                s["hits"] = [b + x for x in a]; s["full"] = self.F(b + a[-1]) + m.get("neg", 2)
            elif k == "anchor": m["cut"] = f + 1; s["on"] = f + 1 - m.get("pre", 4); s["full"] = f + 1 + m.get("post", 1)
            elif k == "whip": s["on"] = f - m.get("pre", 4); s["full"] = f + m.get("post", 1)
            elif k != "cut": raise SystemExit(f"jurus tidak dikenal: {k}")
        if self.F(S[0]["beat"]) != 0: raise SystemExit("adegan pertama harus mulai di beat 0")
        for a, c in zip(S, S[1:]):
            if c["on"] < a["full"]: raise SystemExit(f"'{c['clip']}' (beat {c['beat']}) mulai sebelum '{a['clip']}' selesai datang")
        self.close = E.get("close"); self.end = self.F(self.close["beat"]) if self.close else self.n
        self.clips, self._comp, self._fig = [], {}, {}
        for i, s in enumerate(S):  # klip yang sama di dua adegan = dua Clip, jam sendiri-sendiri
            C = Clip(s["clip"], E["clips"][s["clip"]], W, H, self.fps, root); C.prepare(s["on"], min(self.n, S[i + 1]["full"] + 2) if i + 1 < len(S) else self.n); self.clips.append(C); m = s["move"]
            if m["type"] == "anchor":
                P = self.clips[i - 1]; q = m["cut"]; old, new = m["old"], m["new"]
                (cx, cy), ho = self.spot(P, old); a = P.point((cx, cy), q); (nx, ny), hn = self.spot(C, new)
                ho *= P.scale * P.cam(q)[0, 0]; C.place(((nx, ny), a[:2], ho / hn if ho and hn else 0)); m["c"] = a[:2]; m["r"] = hn * C.scale / ho if ho and hn else 1.25
        self.beatsheet = sorted({round(h, 4) for s in S for h in s["hits"]} | {round(h, 4) for s in S for x in s.get("fx", []) for h in self.fxhits(x)} | ({self.close["beat"], self.close.get("morph", self.close["beat"] + 1)} if self.close else set()))
        rng = np.random.default_rng(1); self.noise = [cv2.GaussianBlur(rng.normal(size=(H, W)).astype(np.float32), (0, 0), .7 * W / 1080 + .1)[..., None] * E.get("grain", .012) for _ in range(6)]

    def F(self, beat): return 0 if beat <= 0 else max(0, int(round(beat * self.b + self.off - 1e-6)))

    def spot(self, C, a):
        """jangkar: masker -> (titik tengah 0..1, tinggi px); titik [x,y] atau [x,y,tinggi 0..1]"""
        if isinstance(a, list): return a[:2], a[2] * C.h if len(a) > 2 else 0
        x0, y0, x1, y1 = C.bbox(a); return ((x0 + x1) / 2 / C.w, (y0 + y1) / 2 / C.h), y1 - y0

    # ---- isi satu adegan ----
    def scene(self, i, fr, walker=True):
        C, s = self.clips[i], self.S[i]; im = C.base(fr)
        for x in s.get("fx", []):
            if x["type"] == "walker": im = self.clean(im, C, x["replace"], fr, x.get("halo", .55)) if "replace" in x else im; im = self.walker(im, i, x, fr) if walker else im
            else: im = getattr(self, "fx_" + x["type"])(im, C, x, fr)
        return im

    def fxhits(self, x):
        if x["type"] == "twinkle": return x["beats"]
        if x["type"] == "sequence": return [x["from"] + j * x.get("step", .25) for j in range(x.get("count") or (len(x["masks"]) if "masks" in x else 8))]
        if x["type"] == "blink": return list(np.arange(x["from"], x["to"] - 1e-6, x.get("step", .5)))
        if x["type"] == "walker": return list(np.arange(x["blink"][0], x["blink"][1] - 1e-6, .5)) + list(np.arange(x["walk"][0], x["walk"][1] - 1e-6, .25)) if "walk" in x else []
        return []

    def lamp(self, im, a, k, tint, glow=.5):
        """menyalakan benda: isinya terang, cahayanya bocor ke sekitar"""
        if k <= .01: return im
        L = (im @ warna.Y)[..., None]; on = np.clip(tint * (.62 + .75 * L), 0, 1); im = mix(im, on, a * k)
        return 1 - (1 - im) * (1 - np.clip(soft(a, 14 * self.W / 1080) * .9, 0, 1)[..., None] * tint * glow * k)

    def tint(self, x, d): return np.array([int(x["tint"].lstrip("#")[i:i + 2], 16) for i in (0, 2, 4)], np.float32) / 255 if "tint" in x else d

    def fx_twinkle(self, im, C, x, fr):
        hit = [self.F(b) for b in x["beats"]]; past = [h for h in hit if h <= fr]
        if not past: return im
        d = fr - past[-1]; k = 1. if x.get("stay") and past[-1] == hit[-1] else max(0, 1 - max(0, d - x.get("hold", 3)) / 3); return self.lamp(im, C.matte(x["mask"], fr), k * x.get("gain", .8), self.tint(x, warm), .3)

    def parts(self, C, mask, order):
        """huruf/jendela satu per satu dari satu masker: bagian yang bertumpuk mendatar (titik i, aksen) disatukan"""
        key = (id(C), json.dumps(mask), order)
        if key not in self._comp:
            m = C.masks.get(mask); n, lab, st, ce = cv2.connectedComponentsWithStats((m > .4).astype(np.uint8)); big = max(st[1:, 4], default=0); ids = [j for j in range(1, n) if st[j, 4] > max(6, .02 * big)]; g = []
            for j in sorted(ids, key=lambda j: st[j, 0]):
                x0, x1 = st[j, 0], st[j, 0] + st[j, 2]
                for q in g if order == "x" else []:
                    if min(x1, q[1]) - max(x0, q[0]) > .5 * min(x1 - x0, q[1] - q[0]): q[0], q[1] = min(x0, q[0]), max(x1, q[1]); q[2].append(j); break
                else: g.append([x0, x1, [j], ce[j]])
            if order == "y": g.sort(key=lambda q: q[3][1])
            if order == "snake":  # baris atas ke kanan, baris berikutnya balik ke kiri
                hh = np.median(st[ids, 3]) * .6; g.sort(key=lambda q: q[3][1]); rows = []
                for q in g: rows[-1].append(q) if rows and q[3][1] - rows[-1][0][3][1] < hh else rows.append([q])
                g = [q for r, row in enumerate(rows) for q in sorted(row, key=lambda q: q[3][0], reverse=r % 2 == 1)]
            out = []
            for q in g: a = m * cv2.dilate(np.isin(lab, q[2]).astype(np.float32), np.ones((3, 3))); out.append(np.clip(cv2.warpAffine(a, C.M, (C.W, C.H)), 0, 1))
            if not out: raise SystemExit(f"sequence: masker {mask} di klip '{C.key}' kosong")
            self._comp[key] = out
        return self._comp[key]

    def fx_sequence(self, im, C, x, fr):
        st = x.get("step", .25); A = [None] * len(x["masks"]) if "masks" in x else self.parts(C, x["split"], x.get("order", "x")); n = len(A); last = self.F(x["from"] + (n - 1) * st); T = self.tint(x, warm)
        hold = x.get("hold", max(1, round(st * self.b) - 1)); dec = x.get("decay", 2); rest = x.get("rest", 0)
        if fr < self.F(x["from"]): return im
        for j in range(n):
            d = fr - self.F(x["from"] + j * st)
            if d < 0: break
            k = max(rest if fr > last + hold else 0, 1. if d < hold else 1 - (d - hold + 1) / (dec + 1), 1. if x.get("keep") else 0)
            if k > .01:
                a = C.matte(x["masks"][j], fr) if A[j] is None else cv2.warpAffine(A[j], C.cam(fr), (C.W, C.H)); im = self.lamp(im, a, k, T, x.get("glow", .5))
        return im

    def clean(self, im, C, mask, fr, halo=0):
        """hapus benda: isi lubangnya dari sekitarnya (cukup untuk latar gelap atau rata)"""
        a = C.matte(mask, fr); ys, xs = np.where(a > .1)
        if not len(xs): return im
        h = ys.max() - ys.min(); p = max(8, int((.35 + 1.6 * halo) * h)); x0, x1, y0, y1 = max(0, xs.min() - p), min(self.W, xs.max() + p), max(0, ys.min() - p), min(self.H, ys.max() + p)
        g = max(3, int((.07 + 2 * halo) * h)) | 1; m = cv2.dilate((a[y0:y1, x0:x1] > .05).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (g, g))); c = (im[y0:y1, x0:x1] * 255).astype(np.uint8)
        e = min(1, 90 / max(1, h)); z = lambda a, i: cv2.resize(a, None, fx=e, fy=e, interpolation=i) if e < 1 else a; q = cv2.inpaint(z(c, cv2.INTER_AREA), z(m, cv2.INTER_NEAREST), 5, cv2.INPAINT_TELEA).astype(np.float32) / 255; q = cv2.GaussianBlur(q, (0, 0), max(1, h * e * (1 + 2 * halo) / 14)); q = cv2.resize(q, (c.shape[1], c.shape[0]), interpolation=cv2.INTER_CUBIC) * (1 - min(.5, .75 * halo)); f = cv2.GaussianBlur(m.astype(np.float32), (0, 0), max(1, h * (.05 + .22 * halo))); out = im.copy(); out[y0:y1, x0:x1] = mix(c.astype(np.float32) / 255, q, f); return out

    def pulse(self, x, fr, a, z, st):
        """redup-nyala: penuh di ketukan, luruh 3 frame terakhir"""
        if fr < self.F(a): return 1.
        j = int((fr - self.F(a)) / (st * self.b) + 1e-3); h, e = self.F(a + j * st), self.F(a + (j + 1) * st)
        while e <= fr: j += 1; h, e = self.F(a + j * st), self.F(a + (j + 1) * st)
        L = max(1, e - h); return float(np.interp((fr - h) / L, [0, .39, .6, .8], [1, .82, .18, 0]))

    def fx_blink(self, im, C, x, fr):
        if not self.F(x["from"]) <= fr < self.F(x["to"]): return im
        return mix(self.clean(im, C, x["mask"], fr), im, self.pulse(x, fr, x["from"], x["to"], x.get("step", .5)))

    def walker(self, im, i, x, fr, shift=(0, 0), dim=True):
        """lampu pejalan kaki: diam -> berkedip tiap setengah ketukan -> melangkah tiap seperempat ketukan"""
        C = self.clips[i]
        if "replace" in x: (cx, cy), h = self.spot(C, x["replace"]); h *= C.scale
        else: (cx, cy), h = x["at"], x.get("h", .1) * self.H / 1
        p = C.point((cx, cy), fr) if "replace" in x else np.float32([cx * self.W, cy * self.H]); pose, k = "diam", 1.
        if "blink" in x and self.F(x["blink"][0]) <= fr < self.F(x["blink"][1]): k = self.pulse(x, fr, *x["blink"], .5)
        if "walk" in x and fr >= self.F(x["walk"][0]):
            st = x.get("step", .25); hits = [self.F(b) for b in np.arange(x["walk"][0], x["walk"][1] + 1, st)]; j = max(q for q, f in enumerate(hits) if f <= fr) if fr < hits[-1] else len(hits) - 1
            pose = (j + 1) % 4; p = p + np.float32([x.get("dx", .008) * self.W * (j + 1), 0]); k = .4 if fr > hits[j] and dim and (fr + 1 >= self.F(x["walk"][0] + (j + 1) * st)) else 1.
        key = (pose, round(h)); self._fig.setdefault(key, pejalan.figure(pose, h) if pejalan.figure('diam', h) is not None else 0); f = self._fig[key]; n = f.shape[0]
        a = cv2.warpAffine(f, np.float32([[1, 0, p[0] + shift[0] - n / 2], [0, 1, p[1] + shift[1] - n / 2]]), (self.W, self.H))
        hal = np.clip(soft(a, h * .14) * .6 + soft(a, h * .55) * 1.9, 0, 1)[..., None]; im = 1 - (1 - im) * (1 - hal * self.tint(x, glowblue) * k * .85); return mix(im, self.tint({}, ice) * 1.02, a * (.05 + .95 * k)).clip(0, 1)

    # ---- jurus: bagaimana adegan i datang di atas adegan sebelumnya ----
    def mv_grid(self, base, s, fr):
        new = self.scene(s["i"], fr); m = s["move"]; out = base.copy(); order = m.get("order", CELLS)
        for j, (r, c) in enumerate(order):
            f = self.F(s["hits"][j])
            if fr >= f:
                y0, y1, x0, x1 = r * self.H // 3, (r + 1) * self.H // 3, c * self.W // 3, (c + 1) * self.W // 3; out[y0:y1, x0:x1] = flash(new[y0:y1, x0:x1], KINDS[j % 9] if fr == f else "")
        return out

    def lines(self, im, k=1.):
        w = max(2, round(self.W / 420)); im = im.copy()
        for j in (1, 2): x, y = self.W * j // 3, self.H * j // 3; im[:, x - w // 2:x - w // 2 + w] *= 1 - k; im[y - w // 2:y - w // 2 + w] *= 1 - k
        return im

    def mv_build(self, base, s, fr):
        m, C = s["move"], self.clips[s["i"]]; new = self.scene(s["i"], fr); O = m["objs"]; k = sum(fr >= self.F(o["beat"]) for o in O); keep = m.get("color", .08); q = min(1, k / min(4, len(O)))
        L = base.mean(2, keepdims=True) * np.float32([1.02, .985, 1.04]); out = (L + (base - L) * (1 - (1 - keep) * q)) * (1 - m.get("dim", 0) * q)  # latar lama kehilangan warna seiring benda datang
        for j, o in enumerate(O):
            d = fr - self.F(o["beat"])
            if d < 0: continue
            a = C.matte(o["mask"], fr); col = new if "tint" not in o else np.broadcast_to(self.tint(o, warm), new.shape); out = mix(out, flash(col, o.get("flash", ("bright", "neg")[j % 2]) if d < 2 else ""), a)
        return out

    def mv_peel(self, base, s, fr):
        P = self.clips[s["i"] - 1]; new = self.scene(s["i"], fr); a = np.zeros((self.H, self.W), np.float32)
        for b, r in s["move"]["regions"]:
            if fr >= self.F(b): a = np.maximum(a, P.matte(r, fr))
        return mix(base, new, a)

    def mv_strips(self, base, s, fr):
        m = s["move"]; new = self.scene(s["i"], fr); out = base.copy(); y = m.get("dir", "x") == "y"; N = self.H if y else self.W; e = [round(v * N) for v in m["edges"]]; rev = m.get("reverse", False)
        for j, b in enumerate(s["hits"]):
            d = fr - self.F(b)
            if d < 0: continue
            q = slice(N - e[j + 1], N - e[j]) if rev else slice(e[j], e[j + 1]); q = (q, slice(None)) if y else (slice(None), q); out[q] = flash(new[q], "neg" if d < m.get("neg", 2) else "")
        return out

    def mv_anchor(self, base, s, fr):
        m = s["move"]; f, c = m["cut"], m["c"]; tw = m.get("twist", 3); r = max(m.get("zoom", 1.45), m["r"]); pre, post = m.get("pre", 4), m.get("post", 1)
        if fr < f:  # ukur: 1,01 -> 1,10 -> 1,24 -> 1,47
            q = lambda t: max(0, t) ** 2; t = (fr - s["on"] + 1) / pre; z, z0 = r ** q(t), r ** q(t - 1 / pre); d = tw * q(t); return warp(swirl(base, c, z / z0, d - tw * q(t - 1 / pre)), c, z, d)
        new = self.scene(s["i"], fr); t = 1 - (fr - f) / post; return warp(swirl(new, c, 1 + .1 * t, tw * .5 * t), c, max(1., 1 + (r / m["r"] - 1) * t * .5), 0)

    def mv_whip(self, base, s, fr):
        m = s["move"]; g = lambda f: float(np.interp((f - s["on"]) / (s["full"] - s["on"]), [0, .2, .4, .6, .8, 1], [0, .015, .07, .22, .72, 1])); x = g(fr); v = (g(fr + 1) - g(fr - 1)) / 2  # ukur: nyaris diam, lalu meledak di 2 frame terakhir
        i = s["i"]; hold = m.get("hold"); old = self.scene(i - 1, fr, walker=False) if hold == "walker" else self.clean(base, self.clips[i - 1], hold, fr) if hold else base; new = self.scene(i, fr)
        sx, sy = {"left": (1, 0), "right": (-1, 0), "up": (0, 1), "down": (0, -1)}[m.get("dir", "left")]; ax = 1 if sx else 0; N = self.W if sx else self.H; first = sx + sy > 0
        strip = np.concatenate([old, new] if first else [new, old], ax); pos = x * N if first else (1 - x) * N; k = max(1, int(v * N)) | 1
        p = k + 2; idx = np.clip(np.arange(int(pos) - p, int(pos) + N + p), 0, 2 * N - 1); w = np.take(strip, idx, ax); w = cv2.blur(w, (k, 1) if sx else (1, k)) if k > 1 else w; out = w[:, p:p + N] if sx else w[p:p + N]
        if hold and x < .5:  # benda yang dipegang tetap tajam dan tertinggal di belakang sapuan
            sh = (-sx * x * N * .8, -sy * x * N * .8); P = self.clips[i - 1]
            if hold == "walker": out = self.walker(out, i - 1, next(z for z in self.S[i - 1]["fx"] if z["type"] == "walker"), fr, sh, dim=False)
            else: T = np.float32([[1, 0, sh[0]], [0, 1, sh[1]]]); out = mix(out, cv2.warpAffine(base, T, (self.W, self.H)), cv2.warpAffine(P.matte(hold, fr), T, (self.W, self.H)))
        return out

    # ---- satu frame ----
    def comp(self, fr):
        done = [s for s in self.S if s["full"] <= fr]; cur = done[-1] if done else None; out = self.scene(cur["i"], fr) if cur else np.zeros((self.H, self.W, 3), np.float32); i = cur["i"] + 1 if cur else 0
        if i < len(self.S) and fr >= self.S[i]["on"]: s = self.S[i]; out = getattr(self, "mv_" + s["move"]["type"])(out, s, fr)
        for s in self.S:
            m = s["move"]
            if m["type"] == "grid" and s["on"] <= fr < self.F(m.get("lines", s["beat"] + 7)): out = self.lines(out)
        return out

    def box(self, fr):
        """penutup: layar mengecil jadi kotak tengah kisi, isinya berganti jadi pembuka -> video berputar"""
        c = self.close; W, H = self.W, self.H; D = c.get("frames", 7); s = 1 - (1 - 1 / 3) * min(1, (fr - self.end + 1) / D); im = self.comp(fr); w, h = round(W * s), round(H * s); q = cv2.resize(cv2.GaussianBlur(im, (0, 0), .35 / s) if s < .7 else im, (w, h), interpolation=cv2.INTER_AREA)
        t0 = self.F(c.get("morph", c["beat"] + 1)); T = c.get("morph_frames", 6)
        if fr >= t0:  # bagian gelap (siluet) datang dulu, langit menyusul
            y0, x0 = H // 3, W // 3; tgt = cv2.resize(self.scene(0, 0)[y0:2 * H // 3, x0:2 * W // 3], (w, h)); L = tgt @ warna.Y; r = np.argsort(np.argsort(L[::4, ::4].ravel())).reshape(L[::4, ::4].shape).astype(np.float32); r = cv2.resize(r / r.max(), (w, h)); p = (fr - t0 + 1) / T
            q = mix(q, tgt, np.clip((p * 1.3 - r) / .3, 0, 1)); q = flash(q, "neg") if fr >= self.n - 1 else q
        out = np.zeros((H, W, 3), np.float32); x, y = (W - w) // 2, (H - h) // 2; out[y:y + h, x:x + w] = q; return out

    def render(self, fr):
        out = self.box(fr) if self.close and fr >= self.end else self.comp(fr); L = out.max(2, keepdims=True); return (np.clip(out + self.noise[fr % 6] * np.clip(L * 6, 0, 1), 0, 1) * 255 + .5).astype(np.uint8)


FILM = None
def _one(fr): return FILM.render(fr).tobytes()
def _im(fr): return FILM.render(fr)


def pool():
    """cache masker dan warna dihangatkan dulu, lalu fork; OpenCV wajib satu thread sebelum fork (kalau tidak, macet)"""
    F = FILM; cv2.setNumThreads(1)
    for C in F.clips: C.base(C.f0)
    return mp.get_context("fork").Pool(min(os.cpu_count(), 8))


def many(frs):
    with pool() as p: return p.map(_im, [min(FILM.n - 1, f) for f in frs], chunksize=2)


def grid(ims, cols, w=300):
    ims = [cv2.resize(i, (w, round(i.shape[0] * w / i.shape[1])), interpolation=cv2.INTER_AREA) for i in ims]; h = max(i.shape[0] for i in ims); ims = [cv2.copyMakeBorder(i, 0, h - i.shape[0], 0, 0, cv2.BORDER_CONSTANT) for i in ims]
    ims += [np.zeros_like(ims[0])] * (-len(ims) % cols); return np.vstack([np.hstack(ims[i:i + cols]) for i in range(0, len(ims), cols)])


def tag(im, s):
    im = im.copy(); k = min(im.shape[:2]) / 1080
    for c, t in ((0, 16), (255, 5)): cv2.putText(im, s, (int(24 * k), int(90 * k)), 0, 2.4 * k, (c,) * 3, max(1, int(t * k)), cv2.LINE_AA)
    return im


def save(p, im): cv2.imwrite(p, im[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, 92]); print(p)


def main():
    global FILM
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); ap.add_argument("project"); ap.add_argument("--sheet", action="store_true"); ap.add_argument("--at"); ap.add_argument("--around", type=float)
    ap.add_argument("--masks", action="store_true"); ap.add_argument("--grades"); ap.add_argument("--crf", type=int, default=15); ap.add_argument("--draft", action="store_true"); a = ap.parse_args(); root = os.path.abspath(a.project); out = os.path.join(root, "out"); os.makedirs(out, exist_ok=True); F = FILM = Film(root, a.draft)
    cols = 6 if F.H > F.W else 4
    if a.masks:
        ims = []
        for k, C in {c.key: c for c in F.clips}.items():
            for m in C.spec.get("masks", {}): al = C.masks.get(m)[..., None]; ims.append(tag(((C.ref / 255. * (.25 + .75 * al) + np.float32([1, 0, .4]) * .35 * (1 - al)) * 255).clip(0, 255).astype(np.uint8), f"{k}.{m}"))
        if not ims: raise SystemExit("tidak ada masker")
        return save(os.path.join(out, "masks.jpg"), grid(ims, min(5, len(ims)), 380))
    if a.grades:
        C = next(c for c in F.clips if c.key == a.grades); raw = C.raw(C.f0); return save(os.path.join(out, f"grades-{a.grades}.jpg"), grid([tag((warna.apply(raw, warna.fit(raw, g)) * 255).astype(np.uint8), g) for g in ["asli", *warna.PRESETS]], 4, 420))
    if a.at: B = a.at.split(","); return [save(os.path.join(out, f"beat-{b}.jpg"), im) for b, im in zip(B, many([F.F(float(b)) for b in B]))]
    if a.around is not None: f = F.F(a.around); R = range(max(0, f - 6), min(F.n, f + 6)); return save(os.path.join(out, f"around-{a.around:g}.jpg"), grid([tag(im, f"{q - f:+d}") for q, im in zip(R, many(R))], cols, 320))
    if a.sheet: B = [b for b in F.beatsheet if F.F(b) < F.n]; return save(os.path.join(out, "sheet.jpg"), grid([tag(im, f"b{b:g}") for b, im in zip(B, many([F.F(b) for b in B]))], cols + 2, 260))

    wav = F.E.get("music", "auto")
    if wav == "auto": import nada; wav = os.path.join(out, "music.wav"); nada.make(wav, F.E["bpm"], F.E["beats"], F.E.get("offset", 0), F.beatsheet, F.close["beat"] if F.close else None)
    elif wav: wav = os.path.join(root, wav)
    dst = os.path.join(out, "draf.mp4" if a.draft else "video.mp4"); cmd = ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{F.W}x{F.H}", "-r", str(F.fps), "-i", "-"]
    if wav: cmd += ["-i", wav, "-c:a", "aac", "-b:a", "256k"]
    cmd += ["-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "medium", "-crf", str(a.crf), "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-t", f"{F.n / F.fps}", "-movflags", "+faststart", dst]
    ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    with pool() as p:
        for i, b in enumerate(p.imap(_one, range(F.n), chunksize=4)):
            ff.stdin.write(b)
            if i % 60 == 0: print(f"{i}/{F.n}", flush=True)
    ff.stdin.close()
    if ff.wait(): raise SystemExit("ffmpeg gagal")
    print(dst)


if __name__ == "__main__": main()
