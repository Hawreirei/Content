"""Frame + musik -> mp4. python3 alat/gabung.py [--tanpa-harga]
Versi tanpa harga memakai frame yang sama, kecuali bagian akhir di out/frames_th (node render.mjs --tanpa-harga --dari 40.8 --folder frames_th --frame-saja)."""
import os, subprocess, sys
from pathlib import Path
O = Path(__file__).parent.parent / "out"; th = "--tanpa-harga" in sys.argv; nama = "skorin-kurang-satu" + ("-tanpa-harga" if th else ""); src = O / "frames"
if th:
    src = O / "gabungan_th"; src.mkdir(exist_ok=True)
    for f in sorted((O / "frames").glob("*.jpg")): g = src / f.name; g.unlink(missing_ok=True); h = O / "frames_th" / f.name; g.symlink_to(h if h.exists() else f)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", str(src / "%04d.jpg"), "-i", str(O / "musik.wav"), "-vf", "scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-maxrate", "9M", "-bufsize", "18M", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "aac", "-b:a", "320k", "-shortest", "-movflags", "+faststart", str(O / f"{nama}.mp4")], check=True)
print(nama, round(os.path.getsize(O / f"{nama}.mp4") / 1e6, 1), "MB")
