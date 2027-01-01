"""Gambar semua aset library → demo/katalog-1.jpg … + KATALOG.md. Jalankan lagi setiap ada aset baru (daftarnya di katalog/film.js).
Pakai: python3 katalog.py [--jobs 4] [--hanya-susun]     ±3 menit; --hanya-susun memakai still yang sudah ada"""
import json, pathlib, re, subprocess, sys, textwrap
from PIL import Image, ImageDraw, ImageFont
T = pathlib.Path(__file__).resolve().parent; R = T.parent; K = R / "katalog"; jobs = sys.argv[sys.argv.index("--jobs") + 1] if "--jobs" in sys.argv else "4"
subprocess.run(["node", str(T / "render.mjs"), str(K), "--lembar"], check=True, stdout=subprocess.DEVNULL); L = json.loads((K / "out/lembar.json").read_text())["katalog"]
if "--hanya-susun" not in sys.argv: subprocess.run(["node", str(T / "render.mjs"), str(K), "--at", ",".join(f"{i + .5}" for i in range(len(L))), "--ss", "1", "--jobs", jobs, "--w", "64", "--cols", "10"], check=True)
def huruf(nama, n):
    for p in nama:
        try: return ImageFont.truetype(p, n)
        except OSError: pass
    return ImageFont.load_default(n)
tebal = ["Inter-SemiBold.otf", "DejaVuSans-Bold.ttf", "Arial Bold.ttf"]; biasa = ["Inter-Regular.otf", "DejaVuSans.ttf", "Arial.ttf"]; mono = ["DejaVuSansMono.ttf", "Menlo.ttc", "Courier New.ttf"]
H1, KET, KODE = huruf(tebal, 40), huruf(biasa, 19), huruf(mono, 17); S, G, KOL, LBL = 340, 18, 5, 92; KRT, TNT, SMR = "#F4EAD6", "#2B1D16", "#8A5A34"
def muat(s, f, w):  # potong di lebar kotak, bukan di jumlah huruf
    if f.getlength(s) <= w: return s
    while f.getlength(s + " …") > w: s = s.rsplit(" ", 1)[0]
    return s + " …"
grup = list(dict.fromkeys(a["grup"] for a in L)); md = ["# Katalog aset Cozyfood", "", "Dibuat otomatis oleh `tools/katalog.py` dari `katalog/film.js`. Kode di tabel ini adalah kode yang dijalankan untuk gambarnya.", "Impor: `import { film, rajang, P, B, F, X, S, C, Y, … } from 'cozyfood'`.", ""]
for n, g in enumerate(grup, 1):
    A = [(i, a) for i, a in enumerate(L) if a["grup"] == g]; br = -(-len(A) // KOL); W = KOL * S + (KOL + 1) * G; Z = Image.new("RGB", (W, 84 + br * (S + LBL + G) + G), KRT); d = ImageDraw.Draw(Z); d.text((G, 22), g, font=H1, fill=TNT)
    md += [f"## {g}", "", f"![{g}](demo/katalog-{n}.jpg)", "", "| Kode | Keterangan |", "|---|---|"]
    for j, (i, a) in enumerate(A):
        x, y = G + (j % KOL) * (S + G), 84 + (j // KOL) * (S + LBL + G); im = Image.open(K / f"out/at_{i + .5:.2f}.jpg").convert("RGB"); w, h = im.size; Z.paste(im.crop((0, (h - w) // 2, w, (h + w) // 2)).resize((S, S), Image.LANCZOS), (x, y))
        kode = textwrap.wrap(a["kode"], 33)[:2]; kode = kode[:1] + [kode[1][:32] + "…"] if len(textwrap.wrap(a["kode"], 33)) > 2 else kode
        for q, s in enumerate(kode): d.text((x, y + S + 8 + q * 21), s, font=KODE, fill=SMR)
        d.text((x, y + S + 10 + len(kode) * 21), muat(a["ket"].split(" · sekeping")[0], KET, S), font=KET, fill=TNT); md.append(f"| `{a['kode'].replace('|', chr(92) + '|')}` | {a['ket']} |")
    Z.save(R / f"demo/katalog-{n}.jpg", quality=86); md.append("")
(R / "KATALOG.md").write_text("\n".join(md)); print(len(L), "aset,", len(grup), "lembar → demo/katalog-*.jpg, KATALOG.md")
