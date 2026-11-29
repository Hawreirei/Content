"""Stack the four worlds into a 1080x1920 (9:16) video.

Run: python3 compose.py  -> empat-dunia.mp4
"""
import os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
from timing import W, H, FPS, N, SEG

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "out")
VW, VH = 1080, 1920
TOP = 200
GAP = 10
BG = (15, 15, 18)
ORANGE = (255, 122, 47)
INTER = "/usr/share/fonts/opentype/inter/"
f_title = ImageFont.truetype(INTER + "Inter-Bold.otf", 60)
f_sub = ImageFont.truetype(INTER + "Inter-Medium.otf", 30)
f_lab = ImageFont.truetype(INTER + "Inter-SemiBold.otf", 26)

WORLDS = [
    ("Python", lambda f: f"{OUT}/python/f_{f:04d}.png"),
    ("Motion Canvas", lambda f: f"{ROOT}/motioncanvas/output/project/{f:06d}.png"),
    ("Three.js", lambda f: f"{OUT}/threejs/f_{f:04d}.png"),
    ("Blender", lambda f: f"{OUT}/blender/f_{(f if f >= 315 else f - f % 2):04d}.png"),
]

header = Image.new("RGB", (VW, VH), BG)
d = ImageDraw.Draw(header)
d.text((VW // 2, 78), "Satu karakter, empat dunia", font=f_title, fill=(245, 245, 245), anchor="mm")
d.text((VW // 2, 142), "Python · Motion Canvas · Three.js · Blender", font=f_sub, fill=(150, 150, 160), anchor="mm")


def label(img, x, y, text, active):
    L = Image.new("RGBA", img.size, (0, 0, 0, 0))
    dl = ImageDraw.Draw(L)
    w = dl.textlength(text, font=f_lab)
    fill = (*ORANGE, 240) if active else (10, 10, 14, 170)
    dl.rounded_rectangle([x, y, x + w + 32, y + 44], radius=22, fill=fill)
    dl.text((x + 16, y + 22), text, font=f_lab, fill=(255, 255, 255, 255), anchor="lm")
    img.alpha_composite(L)


def frame(f):
    img = header.copy().convert("RGBA")
    t = f / FPS
    active = min(3, int(t // SEG))
    for k, (name, src) in enumerate(WORLDS):
        y = TOP + k * (H + GAP)
        p = Image.open(src(f)).convert("RGBA")
        img.alpha_composite(p, (0, y))
        label(img, 18, y + 16, f"{k + 1} · {name}", k == active)
    # the seam between two worlds flashes as Oren crosses it
    for b in range(3):
        a = max(0.0, 1 - abs(t - SEG * (b + 1)) / 0.45)
        if a > 0:
            gy = TOP + (b + 1) * (H + GAP) - GAP
            G = Image.new("RGBA", img.size, (0, 0, 0, 0))
            dg = ImageDraw.Draw(G)
            for spread, al in ((14, 60), (7, 120), (0, 255)):
                dg.rectangle([0, gy - spread, VW, gy + GAP + spread], fill=(*ORANGE, int(al * a)))
            img.alpha_composite(G)
    return img.convert("RGB")


def main():
    dst = os.path.join(ROOT, "empat-dunia.mp4")
    if len(sys.argv) > 1:
        frame(int(sys.argv[1])).save(os.path.join(OUT, "test", f"comp_{sys.argv[1]}.png"))
        return
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                           "-s", f"{VW}x{VH}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow",
                           "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", dst], stdin=subprocess.PIPE)
    for f in range(N):
        ff.stdin.write(frame(f).tobytes())
    ff.stdin.close()
    ff.wait()
    print("wrote", dst)


if __name__ == "__main__":
    main()
