# Storyboard pages: one card per shot (frame + notes), three pages, plus an at-a-glance strip.
# Usage: python3 make_board.py shots.json   (shots.json: the SHOTS array from shots.js)
import json, sys, textwrap
from PIL import Image, ImageDraw, ImageFont
SH = json.load(open(sys.argv[1]))
F = '/usr/share/fonts/truetype/noto/'
def font(n, s):
    try: return ImageFont.truetype(F + n, s)
    except OSError: return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf', s)
T, B, I, S = font('NotoSerif-Bold.ttf', 40), font('NotoSerif-Bold.ttf', 27), font('NotoSerif-Italic.ttf', 27), font('NotoSerif-Regular.ttf', 26)
BG, CARD, INK, DIM, RED = (13, 18, 16), (22, 30, 26), (233, 228, 214), (160, 154, 138), (150, 30, 22)
CW, FW, FH = 1600, 405, 720

def card(s):
    im = Image.new('RGB', (CW, FH + 40), BG); d = ImageDraw.Draw(im)
    d.rectangle([20, 20, CW - 20, FH + 20], fill=CARD)
    fr = Image.open(f"stills/shot_{s['n']}.jpg").resize((FW, FH), Image.LANCZOS); im.paste(fr, (20, 20))
    x, y = 20 + FW + 40, 46
    d.text((x, y), f"SHOT {s['n']:02d}", font=T, fill=INK); d.text((x + 230, y + 10), f"{s['t']}  ·  {s['frame']}", font=S, fill=DIM)
    d.rectangle([x, y + 62, x + 60, y + 65], fill=RED); y += 90
    for label, key in [('VO', 'vo'), ('Ekspresi', 'ekspresi'), ('Cahaya & visual', 'cahaya'), ('Suara', 'suara')]:
        d.text((x, y), label, font=B, fill=INK); y += 38
        for line in textwrap.wrap(s.get(key) or '—', 62):
            d.text((x, y), line, font=I if key == 'vo' else S, fill=INK if key == 'vo' else DIM); y += 35
        y += 18
    return im

def page(shots, out, title):
    cards = [card(s) for s in shots]
    H = 130 + sum(c.height for c in cards) + 30
    P = Image.new('RGB', (CW, H), BG); d = ImageDraw.Draw(P)
    d.text((40, 40), title, font=T, fill=INK); d.rectangle([40, 100, 110, 103], fill=RED)
    y = 130
    for c in cards: P.paste(c, (0, y)); y += c.height
    P.save(out, quality=90); print(out, P.size)

page(SH[:5], 'board/storyboard_1.jpg', 'ORDER TERAKHIR · Storyboard 1/4 (shot 1–5)')
page(SH[5:10], 'board/storyboard_2.jpg', 'ORDER TERAKHIR · Storyboard 2/4 (shot 6–10)')
page(SH[10:14], 'board/storyboard_3.jpg', 'ORDER TERAKHIR · Storyboard 3/4 (shot 11–14)')
page(SH[14:], 'board/storyboard_4.jpg', 'ORDER TERAKHIR · Storyboard 4/4 (shot 15–18)')

# at a glance: all 18 frames in story order
tw, th = 300, 533
G = Image.new('RGB', (40 + 9 * (tw + 16), 120 + 2 * (th + 70)), BG); d = ImageDraw.Draw(G)
d.text((40, 30), 'ORDER TERAKHIR · Arsip Seram #02 · 18 shot · 9:16 · ±1:36', font=T, fill=INK)
for i, s in enumerate(SH):
    x, y = 40 + (i % 9) * (tw + 16), 110 + (i // 9) * (th + 70)
    G.paste(Image.open(f"stills/shot_{s['n']}.jpg").resize((tw, th), Image.LANCZOS), (x, y))
    d.text((x, y + th + 10), f"{s['n']:02d} · {s['t']}", font=B, fill=INK)
G.save('board/storyboard_ringkas.jpg', quality=90); print('board/storyboard_ringkas.jpg', G.size)
