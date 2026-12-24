#!/usr/bin/env python3
"""Render edit.json menjadi video.

  python3 render.py <proyek>                    video penuh -> <proyek>/out/video.mp4
  python3 render.py <proyek> --sheet            satu still per potongan -> out/sheet.jpg
  python3 render.py <proyek> --at 0,2,4.5       still pada beat tertentu (1080x1920)
  python3 render.py <proyek> --masks            semua masker ditumpuk di fotonya -> out/masks.jpg
  python3 render.py <proyek> --grades FOTO      semua preset grade untuk satu foto
"""
import argparse, json, multiprocessing as mp, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cv2
import numpy as np
import grade
from plate import Plate


class Clock:
    def __init__(self, bpm, fps, offset, lead):
        self.b, self.off, self.lead = fps * 60 / bpm, offset * fps, lead

    def __call__(self, fr): return (fr + self.lead - self.off + 1e-6) / self.b

    def frame(self, beat): return 0 if beat <= 0 else max(0, int(round(beat * self.b + self.off - self.lead)))


def used(l): return [p for p in [l["photo"]] + ([l["into"]["photo"]] if "into" in l else []) if p[0] != "@"]


class Film:
    def __init__(self, root):
        self.root = root; E = self.E = json.load(open(os.path.join(root, "edit.json")))
        self.W, self.H = E.get("size", [1080, 1920]); self.fps = E.get("fps", 30)
        self.clock = Clock(E["bpm"], self.fps, E.get("offset", 0), E.get("lead", 2))
        self.n = int(round(E["beats"] * self.clock.b))
        self.events, stack = [], []
        for ev in sorted(E["timeline"], key=lambda e: e["beat"]):
            if ev.get("clear"): stack = []
            stack = [l for l in stack if l.get("id") not in ev.get("remove", [])] + [dict(l) for l in ev.get("add", [])]
            self.events.append((self.clock.frame(ev["beat"]), ev["beat"], stack))
        if self.events[0][0] != 0: raise SystemExit("timeline harus mulai di beat 0")
        for l in (l for e in self.events for l in e[2]):
            for p in used(l):
                if p not in E["photos"]: raise SystemExit(f"foto '{p}' tidak ada di edit.json")
        span = {}
        for i, (f, _, st) in enumerate(self.events):
            end = self.events[i + 1][0] if i + 1 < len(self.events) else self.n
            for l in st:
                for p in used(l):
                    a, b = span.get(p, (f, end)); span[p] = (min(a, f), max(b, end))
        def load(it):
            k, (a, b) = it; P = Plate(k, E["photos"][k], self.W, self.H, root, self.clock); P.prepare(a, b); return k, P
        with ThreadPoolExecutor(4) as ex: self.plates = dict(ex.map(load, span.items()))
        rng = np.random.default_rng(1)  # dither: gradasi gelap tidak bergaris
        self.noise = [(rng.random((self.H, self.W, 1)) - rng.random((self.H, self.W, 1))).astype(np.float32) * .8 / 255 for _ in range(4)]

    def layer(self, out, l, fr):
        P = self.plates.get(l["photo"])
        if l["photo"] == "@noise":  # semut TV
            g = np.random.default_rng(fr).random((self.H // 40, self.W // 40, 1)).astype(np.float32) * .9
            col, a = cv2.resize(np.repeat(g, 3, 2) * np.float32([.85, .95, 1.1]), (self.W, self.H), interpolation=cv2.INTER_NEAREST).clip(0, 1), None
        elif "mask" in l: col, a = P.cut(l["mask"], fr)
        else: col, a = P.frame(fr), None
        if "hole" in l:
            h = 1 - P.matte(l["hole"], fr); a = h if a is None else a * h
        if "into" in l:
            I = l["into"]; Q = self.plates[I["photo"]]; clip = Q.matte(I["mask"], fr); fit = I.get("fit", "cover")
            if fit != "aligned":
                if fit == "quad":
                    q = Q.quad(I["mask"]) + np.float32(np.array(Q._off(fr)) + Q.org)
                    M = cv2.getPerspectiveTransform(np.float32([[0, 0], [self.W, 0], [self.W, self.H], [0, self.H]]), q)
                else:
                    ys, xs = np.where(clip > .5); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
                    s = max((x1 - x0) / self.W, (y1 - y0) / self.H) * I.get("zoom", 1)
                    fx, fy = I.get("focus", [.5, .5])  # titik foto isi yang jatuh di tengah bukaan
                    tx = np.clip((x0 + x1) / 2 - s * self.W * fx, x1 - s * self.W, x0); ty = np.clip((y0 + y1) / 2 - s * self.H * fy, y1 - s * self.H, y0)
                    M = np.float32([[s, 0, tx], [0, s, ty], [0, 0, 1]])
                s = (abs(np.linalg.det(M[:2, :2]))) ** .5
                if s < .8:  # saring sebelum diperkecil
                    col = cv2.GaussianBlur(col, (0, 0), .4 / s)
                a = np.ones((self.H, self.W), np.float32) if a is None else a
                col = cv2.warpPerspective(col, M, (self.W, self.H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
                a = np.clip(cv2.warpPerspective(a, M, (self.W, self.H), flags=cv2.INTER_LINEAR), 0, 1)
            if I.get("glass"):  # sisakan pantulan kaca aslinya
                base = Q.frame(fr); col = 1 - (1 - col) * (1 - base * I["glass"])
            a = clip if a is None else a * clip
        a = a * l["opacity"] if a is not None and "opacity" in l else a
        if l.get("shadow") and a is not None:  # bayangan lembut agar potongan menapak
            k = self.H / 1920; r = l.get("shadow_px", 26) * k
            sh = cv2.GaussianBlur(cv2.resize(a, None, fx=.25, fy=.25, interpolation=cv2.INTER_AREA), (0, 0), r / 4)
            sh = cv2.warpAffine(sh, np.float32([[1, 0, 0], [0, 1, r / 8]]), (sh.shape[1], sh.shape[0]))
            out = out * (1 - l["shadow"] * cv2.resize(sh, (self.W, self.H)))[..., None]
        return col if a is None else out + (col - out) * a[..., None]

    def dive(self, base, fr):
        """zoom: kamera masuk ke bukaan (layar TV) yang berisi frame 0, sehingga video berputar tanpa sambungan."""
        z = self.E["zoom"]; Q = self.plates[z["photo"]]; clip = Q.matte(z["mask"], fr); W, H = self.W, self.H
        if not hasattr(self, "inner"):
            self.inner = None; f0 = self.stack(0).astype(np.float32); pad = W  # sisi layar di luar 9:16: pantulan kabur
            w = cv2.copyMakeBorder(f0, 0, 0, pad, pad, cv2.BORDER_REFLECT); s = cv2.GaussianBlur(w, (0, 0), 40) * .45
            k = np.clip((np.abs(np.arange(w.shape[1]) - w.shape[1] / 2) - W / 2) / 60, 0, 1)[None, :, None].astype(np.float32)
            self.inner = w * (1 - k) + s * k; self.pad = pad
        ys, xs = np.where(clip > .5); cx = (xs.min() + xs.max() + 1) / 2; col = clip[:, int(cx) - 20:int(cx) + 20].min(1); yy = np.where(col > .5)[0]
        y0, y1 = yy.min() + 1.5, yy.max() - .5; s = (y1 - y0) / H; t0 = np.array([cx - s * W / 2, y0]); q = t0 / (1 - s)
        a, b = self.clock.frame(z["from"]), self.n; e = np.clip((fr - a) / (b - a), 0, 1); p = z.get("ease", 1.6)
        e = e ** p / (e ** p + (1 - e) ** p); k = (1 / s) ** e; cam = np.float32([[k, 0, q[0] * (1 - k)], [0, k, q[1] * (1 - k)]])
        out = cv2.warpAffine(base, cam, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        m = np.clip(cv2.warpAffine(clip, cam, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), 0, 1)
        if k > 1.5: m = np.clip((m - .5) * min(k, 8) * .6 + .5, 0, 1)
        S = k * s; T = cam[:, :2] @ t0 + cam[:, 2]; M = np.float32([[S, 0, T[0] - S * self.pad], [0, S, T[1]]])
        src = self.inner if S > .7 else cv2.GaussianBlur(self.inner, (0, 0), .4 / S)
        c = cv2.warpAffine(src, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
        return out + (c - out) * m[..., None]

    def render(self, fr):
        out = self.stack(fr); z = self.E.get("zoom")
        if z and fr >= self.clock.frame(z.get("on", z["from"])): out = self.dive(out, fr)
        return (np.clip(out + self.noise[fr % 4] * (out.max(2, keepdims=True) > 1 / 255), 0, 1) * 255 + .5).astype(np.uint8)

    def stack(self, fr):
        st = [e for e in self.events if e[0] <= fr][-1][2]
        full = [i for i, l in enumerate(st) if not {"mask", "hole", "into", "opacity"} & set(l)]
        out = np.zeros((self.H, self.W, 3), np.float32)
        for l in st[full[-1] if full else 0:]: out = self.layer(out, l, fr)
        return out


FILM = None
def _one(fr):
    return FILM.render(fr).tobytes()


def grid(ims, cols, w=300):
    ims = [cv2.resize(i, (w, round(i.shape[0] * w / i.shape[1])), interpolation=cv2.INTER_AREA) for i in ims]
    h = max(i.shape[0] for i in ims)
    ims = [cv2.copyMakeBorder(i, 0, h - i.shape[0], 0, 0, cv2.BORDER_CONSTANT) for i in ims]
    ims += [np.zeros_like(ims[0])] * (-len(ims) % cols)
    return np.vstack([np.hstack(ims[i:i + cols]) for i in range(0, len(ims), cols)])


def tag(im, s):
    im = im.copy(); k = im.shape[1] / 1080
    for c, t in ((0, 14), (255, 5)): cv2.putText(im, s, (int(24 * k), int(80 * k)), 0, 2 * k, (c,) * 3, max(1, int(t * k)), cv2.LINE_AA)
    return im


def save(p, im): cv2.imwrite(p, im[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, 92]); print(p)


def main():
    global FILM
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("project"); ap.add_argument("--sheet", action="store_true"); ap.add_argument("--at")
    ap.add_argument("--masks", action="store_true"); ap.add_argument("--grades"); ap.add_argument("--crf", type=int, default=15)
    a = ap.parse_args(); root = os.path.abspath(a.project); out = os.path.join(root, "out"); os.makedirs(out, exist_ok=True)
    F = FILM = Film(root)
    if a.masks:
        ims = []
        for k, P in F.plates.items():
            src = P.src.astype(np.float32) / 255
            for m in F.E["photos"][k].get("masks", {}):
                al = P.masks.get(m)[..., None]
                ims.append(tag(((src * (.25 + .75 * al) + np.float32([1, 0, .4]) * .35 * (1 - al)) * 255).clip(0, 255).astype(np.uint8), f"{k}.{m}"))
        if not ims: raise SystemExit("tidak ada masker")
        return save(os.path.join(out, "masks.jpg"), grid(ims, min(5, len(ims)), 380))
    if a.grades:
        P = F.plates[a.grades]; g = P.spec.get("grade"); L = g.get("lights") if isinstance(g, dict) else None; ims = []
        for name in grade.PRESETS:
            P.spec["grade"] = {"preset": name, **({"lights": L} if L else {})}; P.spec["fx"] = []; P.prepare(0, 0)
            ims.append(tag((P.canvas * 255).astype(np.uint8), name))
        return save(os.path.join(out, f"grades-{a.grades}.jpg"), grid(ims, 4, 400))
    if a.at:
        for b in a.at.split(","): save(os.path.join(out, f"beat-{b}.jpg"), F.render(min(F.n - 1, F.clock.frame(float(b)))))
        return
    if a.sheet:
        return save(os.path.join(out, "sheet.jpg"), grid([tag(F.render(f), f"b{b:g}") for f, b, _ in F.events if f < F.n], 6))

    wav = F.E.get("music", "auto")
    if wav == "auto":
        import music
        wav = os.path.join(out, "music.wav"); music.make(wav, F.E["bpm"], F.E["beats"], F.E.get("offset", 0), F.E.get("mood", "dark"))
    elif wav: wav = os.path.join(root, wav)
    dst = os.path.join(out, "video.mp4")
    cmd = ["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{F.W}x{F.H}", "-r", str(F.fps), "-i", "-"]
    if wav: cmd += ["-i", wav, "-c:a", "aac", "-b:a", "256k", "-af", f"afade=t=out:st={max(0, F.n / F.fps - .05):.3f}:d=0.05"]
    cmd += ["-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "medium", "-crf", str(a.crf), "-aq-mode", "3",
            "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
            "-t", f"{F.n / F.fps}", "-movflags", "+faststart", dst]
    F.render(0)
    for f, _, _ in F.events: F.render(min(f, F.n - 1))  # hangatkan cache sebelum fork
    cv2.setNumThreads(1); ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    with mp.get_context("fork").Pool(os.cpu_count()) as pool:
        for i, b in enumerate(pool.imap(_one, range(F.n), chunksize=4)):
            ff.stdin.write(b)
            if i % 60 == 0: print(f"{i}/{F.n}", flush=True)
    ff.stdin.close()
    if ff.wait(): raise SystemExit("ffmpeg gagal")
    print(dst)


if __name__ == "__main__": main()
