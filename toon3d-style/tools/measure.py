#!/usr/bin/env python3
"""Measure a Toon 3D render against the style targets (STYLE.md, "Prinsip visual" no. 1 and the metrics table).

  python3 toon3d-style/tools/measure.py out/video.mp4            # samples 2 frames/s with ffmpeg
  python3 toon3d-style/tools/measure.py out/at_*.png              # stills from render.mjs --at

Only the area above the caption is measured (frame scaled to 360×640, rows 0–520).
Targets: luma 0.30–0.45, dark area (luma < 0.2) 15–40 %, saturation 0.40–0.47, warm cast R−B ≤ 0.15.
"""
import glob, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image

TARGETS = {'luma': (0.30, 0.45), 'dark': (0.15, 0.40), 'sat': (0.38, 0.48), 'warm': (0.0, 0.15)}

def frames(args):
    if len(args) == 1 and args[0].lower().endswith(('.mp4', '.mov', '.webm')):
        tmp = tempfile.mkdtemp()
        subprocess.run(['ffmpeg', '-v', 'error', '-i', args[0], '-vf', 'fps=2,scale=360:640', os.path.join(tmp, 'f_%04d.png')], check=True)
        return sorted(glob.glob(os.path.join(tmp, 'f_*.png')))
    out = []
    for a in args: out += sorted(glob.glob(a))
    return out

def main():
    fs = frames(sys.argv[1:])
    if not fs: sys.exit('no frames')
    L, D, S, RB, F, M = [], [], [], [], [], []; prev = None
    for f in fs:
        x = np.asarray(Image.open(f).convert('RGB').resize((360, 640)), dtype=np.float32)[:520] / 255
        l = x @ [0.2126, 0.7152, 0.0722]; mx, mn = x.max(2), x.min(2)
        L.append(l.mean()); D.append((l < 0.2).mean()); S.append(((mx - mn) / np.maximum(mx, 1e-3)).mean())
        RB.append((x[..., 0] - x[..., 2]).mean())
        F.append(np.mean([l[i:i + 16, j:j + 16].std() < 0.02 for i in range(0, 512, 16) for j in range(0, 352, 16)]))
        if prev is not None: M.append(np.abs(l - prev).mean())
        prev = l
    vals = {'luma': np.mean(L), 'dark': np.mean(D), 'sat': np.mean(S), 'warm': np.mean(RB)}
    print(f'{len(fs)} frames')
    for k, v in vals.items():
        lo, hi = TARGETS[k]; ok = lo <= v <= hi
        print(f'  {k:5s} {v:.2f}   target {lo:.2f}–{hi:.2f}   {"ok" if ok else "OUT"}')
    print(f'  flat  {np.mean(F) * 100:.0f} %   (reference 25–34 %)')
    if M: print(f'  motion {np.mean(M):.3f} per sample   (reference 0.11–0.12 at 2 frames/s; stills are not comparable)')

if __name__ == '__main__':
    main()
