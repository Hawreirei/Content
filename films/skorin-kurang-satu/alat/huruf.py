"""Garis luar huruf Plus Jakarta Sans 800 -> huruf.json, dipakai mesin.js untuk membuat huruf 3D. python3 alat/huruf.py"""
import json, sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
D = Path(__file__).parent.parent; f = TTFont(D / "fonts/Jakarta-800.woff2"); gs = f.getGlyphSet(); cm = f.getBestCmap(); U = f["head"].unitsPerEm
out = {}
for ch in "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,?!+=:-–·%()/ '": 
    n = cm.get(ord(ch))
    if not n: print("tidak ada", repr(ch)); continue
    pen = DecomposingRecordingPen(gs); gs[n].draw(pen); cmd = []
    for op, a in pen.value:
        if op == "qCurveTo":            # uraikan titik kendali beruntun menjadi kurva kuadrat tunggal
            for i in range(len(a) - 1):
                c = a[i]; e = a[i + 1] if i == len(a) - 2 else ((a[i][0] + a[i + 1][0]) / 2, (a[i][1] + a[i + 1][1]) / 2); cmd.append(["Q", *[round(v / U, 5) for v in (*c, *e)]])
        elif op == "curveTo": cmd.append(["C", *[round(v / U, 5) for p in a for v in p]])
        elif op in ("moveTo", "lineTo"): cmd.append([op[0].upper(), *[round(v / U, 5) for v in a[0]]])
    out[ch] = {"w": round(gs[n].width / U, 5), "d": cmd}
(D / "assets/huruf.json").write_text(json.dumps(out, separators=(",", ":"))); print(len(out), "huruf; cap", f["OS/2"].sCapHeight / U, "x", f["OS/2"].sxHeight / U)
