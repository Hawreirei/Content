"""Bersihkan frame sumber: samakan pencahayaan, buang blok kompresi di bagian yang diam (atap, gedung, pohon, batu)."""
import sys, os, cv2, numpy as np
from concurrent.futures import ProcessPoolExecutor
from edl import schedule
W = sys.argv[1]; SRC, OUT = W + "/f/%04d.png", W + "/c/%04d.png"
os.makedirs(W + "/c", exist_ok=True); cv2.setNumThreads(1)
rd = lambda i: cv2.imread(SRC % i).astype(np.float32)
need = sorted({j for i, f in schedule() for j in ((i, i + 1) if f else (i,))})

def ref():
    p = W + "/plate.npy"
    if not os.path.exists(p):
        np.save(p, np.median(np.stack([cv2.imread(SRC % i) for i in range(60, 700, 12)]), 0).astype(np.float32))
    return np.load(p)

def gain(im, R):   # eksposur otomatis kamera naik-turun; disamakan lewat bagian yang diam
    m = np.zeros(im.shape[:2], bool); m[445:560, 120:560] = 1; m[790:1000, 60:520] = 1
    r = (R[m] + 4) / (im[m] + 4); return np.clip(np.median(r, 0), .8, 1.35)

def one(i):
    R = ref(); keras = i < 60 or i > 720          # awal dan akhir rekaman paling banyak bloknya
    nb = list(range(18, 75, 3)) if i < 60 else [*range(676, 712, 3), *range(726, 733)] if i > 720 else range(max(3, i - 9), min(750, i + 9) + 1)
    im = rd(i); g = gain(im, R)
    med = np.median(np.stack([rd(j) * (gain(rd(j), R) / g) for j in nb]), 0)   # tetangga disamakan ke frame ini
    d = cv2.GaussianBlur(np.abs(im - med).max(2), (0, 0), 2.2)
    lm = cv2.GaussianBlur(med.mean(2), (0, 0), 2)         # baju/hijab gelap di depan jendela gelap bedanya tipis: ambang ikut turun
    th = np.interp(lm, (15, 45, 90), (5.5, 9, 32 if keras else 17)); al = np.clip((th - d) / (th * .4), 0, 1); al[618:752] = 0          # air dan tepi kolam dibiarkan hidup
    al = cv2.GaussianBlur(al, (0, 0), 1.6)[..., None]
    out = im * (1 - al) + med * al
    sky = ((im[..., 0] > 135) & (im[..., 0] > im[..., 2] * .96)).astype(np.float32); sky[470:] = 0
    sky = cv2.GaussianBlur(cv2.erode(sky, np.ones((5, 5))), (0, 0), 2)[..., None]
    out = out * (1 - sky) + cv2.GaussianBlur(im, (0, 0), 1.3) * sky
    cv2.imwrite(OUT % i, np.clip(out, 0, 255).astype(np.uint8))

if __name__ == "__main__":
    ref()
    if len(sys.argv) > 2: need = [i for i in need if i in set(map(int, sys.argv[2:]))]
    with ProcessPoolExecutor(4) as ex: list(ex.map(one, need, chunksize=4))
    print(len(need))
