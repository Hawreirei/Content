"""Orang-orangan lampu penyeberangan yang bisa melangkah: satu diam, empat pose langkah."""
import cv2
import numpy as np

# sudut derajat, 0 = lurus ke bawah, + = ke depan (kanan): (paha, betis) x2, (lengan atas, bawah) x2, condong badan
POSES = {
    "diam":   ((26, 10), (-22, -26), (42, 70), (-62, -4), 12),
    0:        ((34, 8), (-24, -44), (44, 84), (-64, -4), 14),
    1:        ((20, 2), (-14, -78), (30, 80), (-52, 10), 14),
    2:        ((6, -4), (22, -58), (14, 74), (-26, 40), 12),
    3:        ((-10, -16), (42, -8), (-20, 40), (30, 78), 13),
}


def figure(pose, h):
    """alpha float32, tinggi badan h px, kanvas 1,5h x 1,5h dengan badan di tengah"""
    n = 512; im = np.zeros((n, n), np.uint8); u = n / 1.5; o = np.array([n / 2, n / 2 - .02 * u]); (t1, s1), (t2, s2), (a1, f1), (a2, f2), lean = POSES[pose]
    d = lambda a, l: np.array([np.sin(np.radians(a)), np.cos(np.radians(a))]) * l * u
    def cap(p, q, w):
        cv2.line(im, tuple(np.round(p * 16).astype(int)), tuple(np.round(q * 16).astype(int)), 255, max(1, round(w * u)), cv2.LINE_AA, 4)
        for c in (p, q): cv2.circle(im, tuple(np.round(c * 16).astype(int)), round(w * u / 2 * 16), 255, -1, cv2.LINE_AA, 4)
    hip = o; neck = hip - d(-lean, .27)
    for t, s in ((t1, s1), (t2, s2)): k = hip + d(t, .235); cap(hip, k, .15); cap(k, k + d(s, .235), .125)
    cap(hip - d(-lean, .02), neck + d(-lean, .05), .2)
    for a, f in ((a1, f1), (a2, f2)): e = neck + d(-lean, .03) + d(a, .15); cap(neck + d(-lean, .03), e, .115); cap(e, e + d(f, .14), .1)
    c = neck - d(-lean, .125); cv2.circle(im, tuple(np.round(c * 16).astype(int)), round(.09 * u * 16), 255, -1, cv2.LINE_AA, 4)
    if pose == "diam": ys = np.where(im.max(1) > 99)[0]; figure.s = n / 1.5 / (ys[-1] - ys[0] + 1)
    k = max(8, round(h * 1.5 * getattr(figure, "s", 1))); return cv2.resize(im, (k, k), interpolation=cv2.INTER_AREA if k < n else cv2.INTER_CUBIC).astype(np.float32) / 255
