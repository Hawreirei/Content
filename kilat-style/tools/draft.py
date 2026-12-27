"""Klip/foto mentah -> edit.json draf + out/klip.jpg (kisi koordinat 0..1). Dipanggil new_edit.sh.
Untuk tiap video dicari bagian yang kameranya paling diam, lalu ditulis sebagai 'start'."""
import json, os, re, shutil, subprocess, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "engine"))
import cv2
import numpy as np
from klip import VIDEO, probe
from PIL import Image, ImageOps

P, src = sys.argv[1], sys.argv[2:]; BPM, FPS = 140, 24
# (jurus, beat mulai, beat selesai dipakai) menurut jumlah klip
PLAN = {3: [("grid", 0, 10), ("build", 8, 25), ("strips", 20, 32)],
        4: [("grid", 0, 10), ("build", 8, 16.3), ("whip", 16, 29), ("strips", 24, 32)],
        5: [("grid", 0, 10), ("build", 8, 11.2), ("anchor", 11, 16.3), ("whip", 16, 29), ("strips", 24, 32)],
        6: [("grid", 0, 10), ("build", 8, 11.2), ("anchor", 11, 16.3), ("whip", 16, 20.3), ("peel", 19, 29), ("strips", 24, 32)]}


def frame(p, t):
    if not p.lower().endswith(VIDEO): return np.asarray(ImageOps.exif_transpose(Image.open(p)).convert("RGB"))
    w, h, _, _ = probe(p); o = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.3f}", "-i", p, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    return np.frombuffer(o, np.uint8).reshape(h, w, 3)


def calm(p, need):
    """detik mulai dengan gerak kamera terkecil sepanjang 'need' detik, dan besar geserannya (bagian dari lebar)"""
    w, h, dur, _ = probe(p); sw = 320; sh = round(h * sw / w / 2) * 2; rate = 6
    o = subprocess.run(["ffmpeg", "-v", "error", "-t", "60", "-i", p, "-vf", f"fps={rate},scale={sw}:{sh}", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
    F = np.frombuffer(o, np.uint8).reshape(-1, sh, sw); pos = [np.zeros(2)]
    for a, b in zip(F, F[1:]):
        q = cv2.goodFeaturesToTrack(a, 200, .01, 7); d = np.zeros(2)
        if q is not None:
            r, st, _ = cv2.calcOpticalFlowPyrLK(a, b, q, None, winSize=(21, 21)); ok = st.ravel() == 1
            if ok.sum() > 8: d = np.median((r - q)[ok].reshape(-1, 2), 0)
        pos.append(pos[-1] + d)
    pos = np.array(pos) / sw; n = max(1, min(len(pos), round(need * rate))); s = [np.ptp(pos[i:i + n], 0).max() for i in range(len(pos) - n + 1)]; i = int(np.argmin(np.round(s, 3)))
    return round(i / rate, 2), float(s[i]), dur


def main():
    use, spare = src[:6], src[6:]; plan = PLAN[len(use)]; E = {"size": [1080, 1920], "fps": FPS, "bpm": BPM, "beats": 32, "music": "auto", "clips": {}, "scenes": [], "close": {"beat": 30, "morph": 31}}; cells = []
    for i, (p, (mv, b0, b1)) in enumerate(zip(use, plan)):
        ext = os.path.splitext(p)[1].lower(); key = re.sub(r"[^a-z0-9]+", "_", os.path.splitext(os.path.basename(p))[0].lower()).strip("_")[:14] or f"k{i + 1}"; key = key if key not in E["clips"] and not key[0].isdigit() else f"k{i + 1}"
        dst = os.path.join(P, "klip", key + ext); os.path.abspath(p) != os.path.abspath(dst) and shutil.copy(p, dst); C = {"file": f"klip/{key}{ext}", "grade": "auto", "masks": {}}; need = (b1 - b0) * 60 / BPM; note = "foto"; start = 0
        if ext in VIDEO:
            start, sh, dur = calm(dst, need); C["start"] = start; note = f"{dur:.1f} dtk, perlu {need:.1f}, mulai {start}, geser kamera {sh:.1%}" + (" -> TERLALU GOYANG untuk dikunci" if sh > .06 else "") + (" -> kurang panjang, akan maju-mundur" if dur < need else "")
        im = frame(dst, start); s = {"clip": key, "beat": b0, "move": {"type": mv}}
        if mv == "grid": s["move"]["lines"] = 7; C["masks"]["lampu"] = {"spots": .12}; s["fx"] = [{"type": "twinkle", "mask": "lampu", "beats": [2.5, 5, 7], "stay": True}]
        if mv == "build": C["masks"]["utama"] = {"auto": "subject"}; s["move"] |= {"full": 10, "objects": ["utama"]}
        if mv == "anchor": s["move"] |= {"old": [.5, .5], "new": [.5, .5]}
        if mv == "whip": s["move"]["dir"] = "left"
        if mv == "peel": s["move"] |= {"regions": [[19, {"box": [0, 0, 1, .45]}], [20, {"box": [0, 0, .7, 1]}]], "full": 20.25}
        E["clips"][key] = C; E["scenes"].append(s); print(f"{i + 1}. {key:14s} {mv:7s} beat {b0:<4} {im.shape[1]}x{im.shape[0]}  {note}")
        h, w = im.shape[:2]; k = 620 / max(h, w) if h > w else 760 / w; q = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_AREA).copy(); h, w = q.shape[:2]
        for j in range(1, 20):
            x, y, big = w * j // 20, h * j // 20, j % 2 == 0; c = (255, 235, 0) if big else (150, 140, 40); cv2.line(q, (x, 0), (x, h), c, 1); cv2.line(q, (0, y), (w, y), c, 1)
            if big: cv2.putText(q, f".{j * 5:02d}", (x + 2, 10), 0, .34, (0, 255, 90), 1, cv2.LINE_AA); cv2.putText(q, f".{j * 5:02d}", (2, y - 2), 0, .34, (0, 255, 90), 1, cv2.LINE_AA)
        q = cv2.copyMakeBorder(q, 26, 4, 4, 4, cv2.BORDER_CONSTANT); cv2.putText(q, f"{i + 1}. {key} ({mv})", (8, 18), 0, .5, (255, 255, 255), 1, cv2.LINE_AA); cells.append(q)
    json.dump(E, open(os.path.join(P, "edit.json"), "w"), indent=1, ensure_ascii=False); os.makedirs(os.path.join(P, "out"), exist_ok=True)
    H = max(c.shape[0] for c in cells); rows = [np.hstack([cv2.copyMakeBorder(c, 0, H - c.shape[0], 0, 0, cv2.BORDER_CONSTANT) for c in cells[i:i + 3]]) for i in range(0, len(cells), 3)]; W = max(r.shape[1] for r in rows)
    cv2.imwrite(os.path.join(P, "out", "klip.jpg"), np.vstack([cv2.copyMakeBorder(r, 0, 0, 0, W - r.shape[1], cv2.BORDER_CONSTANT) for r in rows])[..., ::-1], [cv2.IMWRITE_JPEG_QUALITY, 92])
    if spare: print("tidak dipakai (maksimal 6 per 32 beat):", ", ".join(spare))
    print(os.path.join(P, "edit.json"), "+", os.path.join(P, "out", "klip.jpg"))


main()
