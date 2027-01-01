"""Pisahkan karakter dari latar (sekali jalan): kerja/<n>_alpha.png dan kerja/<n>_bg.png."""
import os, sys, cv2, numpy as np
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, "../../masking-style/engine"))
from masks import portrait, Sam, guided
from plate import fill_from
for n in "123":
    im = cv2.imread(f"{D}/photos/{n}.png")[..., ::-1].copy(); H, W = im.shape[:2]
    m = portrait(im, (0, 0, W, H))
    cv2.imwrite(f"{D}/kerja/{n}_alpha.png", (m * 255).astype(np.uint8))
    if n == "2":
        t = Sam(im)({"box": [.34, .79, 1, 1], "points": [[.7, .96, 1], [.45, .97, 1], [.75, .87, 1], [.45, .87, 0], [.97, .78, 0]]})
        cv2.imwrite(f"{D}/kerja/2_putar.png", (t * 255).astype(np.uint8))
    s = im * .35 * (1 - m[..., None]) + np.array([0, 255, 0]) * .0 + im * m[..., None]
    cv2.imwrite(f"{D}/out/cek{n}.jpg", s[..., ::-1])
