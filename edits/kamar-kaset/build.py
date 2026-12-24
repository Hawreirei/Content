"""Menulis edit.json. Foto dari kamera terkunci: p01..p12 + kosong.png (kamar tanpa orang, hasil prep)."""
import json, os; os.chdir(os.path.dirname(os.path.abspath(__file__)))
W, H = 1568, 2353
TV = [[840,752],[870,749],[920,749],[970,753],[1016,762],[1024,772],[1036,892],[1028,901],[928,899],[842,894],[834,886],[831,762]]
tv = {"poly": [[x / W, y / H] for x, y in TV]}
DISC = [((262,730.2),(21.5,40.5),-8,5),((1457.5,1431.5),(34.3,53.6),-3,5),((1402.9,747.2),(29,45.5),8,-6),
        ((517.5,1398),(30,31),0,5),((1067.5,1440),(26,28),0,5)]
# barang yang tidak ikut dicat (koordinat pada pratinjau 862x1294)
BARANG = [[(652,376),(712,333),(733,465),(663,499)],[(725,309),(780,276),(796,358),(738,398)],[(820,306),(862,268),(862,490),(853,488)],
          [(690,673),(776,689),(757,850),(681,798)],[(804,965),(862,1000),(862,1213),(753,1087)],[(0,1003),(42,966),(99,1092),(8,1226)],
          [(433,398),(618,408),(624,522),(610,528),(434,516)],[(222,458),(388,449),(389,536),(229,538)],[(240,386),(265,386),(265,423),(240,423)],
          [(285,380),(311,380),(311,418),(285,418)],[(331,379),(357,379),(357,414),(331,414)],[(379,377),(407,377),(407,413),(379,413)],
          [(58,472),(126,488),(124,572),(56,568)],[(136,502),(184,517),(180,587),(134,578)],[(660,520),(806,470),(814,638),(661,634)],
          [(263,574),(388,574),(388,706),(263,706)],[(452,551),(533,551),(533,618),(452,618)],[(558,564),(609,564),(609,597),(558,597)],[(443,649),(610,649),(610,736),(443,736)],[(443,636),(610,636),(610,641.5),(443,641)],[(443,636),(450,636),(450,650),(443,650)],[(601,636),(610,636),(610,650),(601,650)],[(243,1022),(618,1022),(745,1294),(135,1294)]]
from math import cos, sin, pi
for x, y, a, b in ((144,402,13,24),(802,787,21,32),(772,411,19,27),(284.5,769,17,17.5),(587,792,15,16)): BARANG.append([(x + a*cos(t*pi/12), y + b*sin(t*pi/12)) for t in range(24)])
_poly = lambda q: {"poly": [[round(x / 862, 4), round(y / 1294, 4)] for x, y in q]}
lubang = [(769 + 7*cos(t*pi/12), 411.3 + 10*sin(t*pi/12)) for t in range(24)]   # lubang piringan oranye: dinding kelihatan; kaca TV memantulkan dinding
barang = {"minus": [{"any": [_poly(q) for q in BARANG]}, _poly(lubang), tv]}
def spins(exc=None):
    return [{"type":"spin","center":[c[0]/W,c[1]/H],"axes":[a/W for a in ax],"tilt":t,"speed":v,**({"except":exc} if exc else {})} for c,ax,t,v in DISC]
RED, TEAL, MUSTARD, VIOLET, GREEN, COBALT, PINK = None, "#12b5b0", "#f2a81d", "#8a4be0", "#35b24a", "#2b62f0", "#ff5fa2"
P = {}
def foto(name, i, paint=None, **g):
    P[name] = {"file": f"photos/p{i:02d}.jpg", "masks": {"o": {"file": f"masks/p{i:02d}.png"}, "tv": tv}, "fx": spins("o"),
               "grade": {"protect": "o", "vignette": .55, **({"paint": paint, "nopaint": barang} if paint else {}), **g}}
def kamar(name, paint=None, fx=(), **g):
    P[name] = {"file": "photos/kosong.png", "masks": {"tv": tv}, "fx": spins() + list(fx), "grade": {"vignette": .55, **({"paint": paint, "nopaint": barang} if paint else {}), **g}}
def potong(name, i, x, y, z, cx=.5):   # kaki di (x,y) layar, z = skala terhadap ukuran asli
    foot = {1:.985,2:.955,3:.99,4:.99,5:.985,6:.975,7:.94,8:1.0,9:1.0,10:.935,11:.985,12:.945}[i]
    mid = {1:.56,2:.50,3:.52,4:.52,5:.53,6:.47,7:.54,8:.5,9:.47,10:.5,11:.52,12:.53}[i]
    P[name] = {"file": f"photos/p{i:02d}.jpg", "masks": {"o": {"file": f"masks/p{i:02d}.png"}}, "crop": {"center": [mid, foot], "at": [x, y], "zoom": z, "free": True}}
    return {"photo": name, "mask": "o", "shadow": .55, "shadow_px": max(8, 34 * z)}
T = []
def ev(b, *add, clear=True): T.append({"beat": b, "clear": clear, "add": list(add)})
F = lambda n: {"photo": n}
di_tv = lambda n, fy=.47, z=1.25, fx=.5: {"photo": n, "into": {"photo": "gelap", "mask": "tv", "zoom": z, "focus": [fx, fy]}}

# 1. Hilang, lalu ketahuan ada di dalam TV
foto("p12", 12); ev(0, F("p12"))
kamar("gelap", dim=.52, fx=[{"type": "light", "mask": "tv", "at": 3, "gain": 1.2, "tint": "#a8d4ff", "glow": .30}]); ev(2, F("gelap"))
semut = {"photo": "@noise", "into": {"photo": "gelap", "mask": "tv"}}
foto("p10", 10); foto("p11", 11); foto("p05tv", 5)
ev(3, semut, clear=False); ev(3.5, di_tv("p10"), clear=False)
# 2. Keluar sebagai versi mini di atas barang-barang
ev(4, potong("m3", 3, .335, .356, .155), clear=False)
ev(5, potong("m9", 9, .615, .318, .15), clear=False)
ev(5.5, semut, clear=False); ev(5.75, di_tv("p11"), clear=False)
ev(6, potong("m2", 2, .125, .676, .25), clear=False)
ev(6.5, potong("m7", 7, .865, .668, .25), clear=False)
ev(7, potong("m6", 6, .36, .88, .40), clear=False)
ev(7.25, potong("m12", 12, .63, .494, .135), clear=False)
ev(7.5, potong("m10", 10, .66, .90, .42), clear=False)
# 3. Kamar terkunci: pose dan cat dinding berganti tiap ketukan
foto("p03", 3, TEAL); foto("p04", 4, MUSTARD); foto("p05", 5, VIOLET); foto("p06", 6, GREEN)
for b, n in ((8, "p03"), (9, "p04"), (10, "p05"), (11, "p06")): ev(b, F(n))
# 4. Napas
foto("p02", 2, dim=.42, vignette=.8); P["p02"]["fx"] += [{"type": "pulse", "mask": {"not": "o"}, "at": 12, "until": 16, "period": 2, "depth": 1.55}]
ev(12, F("p02"))
# 5. Datang satu-satu, lalu digantikan
kamar("biru", COBALT); foto("p07", 7, COBALT); P["p07"]["masks"]["a"] = {"file": "masks/p07_a.png"}
ev(16, F("biru")); ev(16.5, {"photo": "p07", "mask": "a"}, clear=False); ev(17, F("p07"))
foto("p08", 8, PINK); ev(18, {"photo": "p08", "mask": "o"}, clear=False); ev(19, F("p08"))
# 6. Pesta: kamar penuh diri sendiri
ramai = [potong("r4",4,.30,.80,.56), potong("r5",5,.72,.80,.56), potong("r3",3,.50,.83,.62), potong("r9",9,.17,.92,.70), potong("r6",6,.86,.92,.70),
         potong("r11",11,.50,.965,.74), potong("r2",2,.27,1.09,.84), potong("r7",7,.76,1.09,.86), potong("r12",12,.50,1.23,.98)]
kamar("kuning", MUSTARD); ev(20, F("kuning"), ramai[0])
for k, l in enumerate(ramai[1:]): ev(20.5 + k * .5 if k < 7 else 24, l, clear=False)
for b, n, c in ((24.5,"r_teal",TEAL),(25,"r_ungu",VIOLET),(25.5,"r_pink",PINK)): kamar(n, c); ev(b, F(n), *ramai)
# 7. Pulang ke merah, masuk TV, kembali ke awal
foto("p01", 1); ev(26, F("p01")); foto("p11b", 11); ev(27, F("p11b"))
foto("p10z", 10, dim=.6); P["p10z"]["fx"] += [{"type": "light", "mask": "tv", "at": 28, "gain": 1, "tint": "#a8d4ff", "glow": .3}]
ev(28, F("p10z"))
if __name__ == "__main__": json.dump({"bpm": 124, "offset": 0, "lead": 2, "beats": 32, "music": "auto", "mood": "retro", "zoom": {"photo": "p10z", "mask": "tv", "on": 28, "from": 28.5, "ease": 1.7},
           "photos": P, "timeline": T}, open("edit.json", "w"), indent=1)
