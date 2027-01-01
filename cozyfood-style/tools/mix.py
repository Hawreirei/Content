"""Suara film cozyfood dari lembarnya: bunyi yang menempel di tiap adegan (film.js) + musik + suasana kolam.
Pakai: python3 mix.py <folder film> [--cek]     membaca out/lembar.json (ditulis render.mjs), menulis out/audio.wav. Hanya numpy + ffmpeg.
Bunyi di film.js: add(1.2, adegan, { bunyi: [[detik di adegan, 'nama fungsi di suara.py', { g: keras, pan: -1..1, …argumen lain }]] })
Musik di film.js: film({ musik: { lagu: 'teras' | 'senja', tempo: 84, nada: 0, keras: .56, alam: 1 } })   nada = geser setengah nada"""
import inspect, json, pathlib, sys
import numpy as np
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); import suara as S

D = pathlib.Path([a for a in sys.argv[1:] if not a.startswith("--")][0]); J = json.loads((D / "out/lembar.json").read_text()); DUR = J["durasi"]; A = J["adegan"]; MU = J.get("musik") or {}; M = S.Mix(DUR); CEK = "--cek" in sys.argv

# ---------- bunyi adegan ----------
def bunyi(nama, o):
    """Panggil suara.<nama>; argumen berbentuk [[t, nilai]…] dijadikan kurva sepanjang d."""
    f = getattr(S, nama, None)
    if f is None or nama.startswith("_"): raise SystemExit(f"bunyi '{nama}' tidak ada di suara.py")
    q = {k: (S.curve(o["d"], *v) if isinstance(v, list) else v) for k, v in o.items() if k not in ("g", "pan")}; salah = set(q) - set(inspect.signature(f).parameters)
    if salah: raise SystemExit(f"bunyi '{nama}' tidak punya argumen {sorted(salah)}; yang ada: {list(inspect.signature(f).parameters)}")
    return f(**q)
n = 0
for a in A:
    for t, nama, *o in a["bunyi"]:
        o = o[0] if o else {}; n += 1; S.seed(100 + n)
        if o.get("g", 1) > 0: M.put("fx", a["t0"] + t, bunyi(nama, o), o.get("g", .4), o.get("pan", 0.))
M.bus.setdefault("fx", np.zeros((M.n + S.SR * 3, 2)))

# ---------- musik ----------
# akor: bas + empat nada petikan · melodi kalimba: (ketukan, nada) · suling: (ketukan, nada, panjang). Birama terakhir selalu menuju akor penutup, yang jatuh tepat di awal adegan terakhir
LAGU = {
    "teras": dict(  # G mayor, terang: lagu film udang galah
        CH=[(43, 50, 59, 62, 66), (40, 52, 59, 62, 67), (48, 55, 59, 64, 67), (50, 57, 62, 64, 69), (47, 54, 57, 62, 66), (40, 52, 55, 62, 67), (45, 52, 60, 64, 67), (50, 57, 60, 64, 66), (48, 55, 62, 64, 67), (50, 57, 62, 66, 69)],
        MEL=[[(0, 79), (1.5, 78), (2, 74), (3, 71)], [(0, 76), (1.5, 74), (2.5, 71)], [(.5, 76), (1, 79), (2, 78), (3, 76)], [(0, 74), (1, 69), (2.5, 74), (3, 76)], [(0, 79), (1.5, 83), (2, 81), (3, 79)], [(0, 78), (1, 76), (2.5, 71), (3, 74)], [(0, 76), (1, 72), (1.5, 76), (2, 79), (3, 81)], [(0, 78), (1.5, 74), (2.5, 76), (3, 78)], [(0, 79), (1, 76), (2, 72), (3, 74)], [(0, 76), (1, 78), (2, 81), (3, 78)]],
        FL={4: [(0, 71, 3), (3, 74, 1)], 5: [(0, 76, 4)], 6: [(0, 72, 2), (2, 76, 2)], 7: [(0, 78, 3), (3, 74, 1)], 8: [(0, 76, 4)], 9: [(0, 78, 2), (2, 81, 2)]},
        PAT=[(0, 0, 1), (1, 2, .62), (2, 3, .72), (3, 1, .50), (3.98, 4, .84), (5, 3, .56), (6, 2, .66), (7, 3, .52)], tutup=(43, 50, 59, 62, 67, 71), atas=(79, 83), pad=(55, 59, 62, 67), kocok=True),
    "senja": dict(  # E minor, lebih pelan dan jarang
        CH=[(40, 52, 59, 62, 67), (48, 55, 59, 64, 67), (43, 50, 59, 62, 67), (50, 57, 62, 66, 69), (45, 52, 60, 64, 67), (40, 52, 59, 62, 67), (48, 55, 59, 64, 67), (47, 54, 57, 62, 66)],
        MEL=[[(0, 71), (1.5, 74), (2, 76)], [(0, 79), (2, 76), (3, 74)], [(0, 74), (1.5, 71), (2.5, 74)], [(0, 69), (2, 74), (3, 78)], [(0, 76), (1, 72), (2.5, 76)], [(0, 79), (1.5, 76), (2.5, 74), (3, 71)], [(0, 72), (2, 76), (3, 79)], [(0, 78), (1.5, 74), (2.5, 71)]],
        FL={2: [(0, 71, 4)], 3: [(0, 69, 2), (2, 74, 2)], 4: [(0, 72, 4)], 5: [(0, 71, 3), (3, 74, 1)], 6: [(0, 76, 4)], 7: [(0, 74, 2), (2, 78, 2)]},
        PAT=[(0, 0, 1), (1, 1, .55), (2, 2, .68), (3, 3, .60), (4, 4, .80), (6, 3, .55)], tutup=(40, 52, 59, 64, 67, 71), atas=(76, 83), pad=(55, 59, 64, 67), kocok=False)}
L = LAGU[MU.get("lagu", "teras")]; G = int(MU.get("nada", 0)); END = float(MU.get("tutup", A[-1]["t0"] if len(A) > 1 else DUR * .8)); NB = max(1, round(END / (240 / float(MU.get("tempo", 84))))); BAR = END / NB; B = BAR / 4; R = np.random.default_rng(int(MU.get("acak", 4)))
k0 = len(L["CH"]); urut = [(b % (k0 - 1)) if b < NB - 1 else k0 - 1 for b in range(NB)]; hum = lambda k=.010: R.normal() * k
for b, q in enumerate(urut):
    c = L["CH"][q]; t = b * BAR; penuh = b >= 1
    for e, i, v in L["PAT"]: M.put("gitar", t + e * B / 2 + hum(.006) + .012, S.gitar(c[i] + G, 2.4, v * (.9 + .1 * R.random())), .30 * v, -.22 + .10 * (i - 2))
    M.put("pad", t - .35, S.pad([(m + 12 if m < 52 else m) + G for m in c[1:]], BAR + .95), .085 if penuh else .05); r = (c[0] - 12 if c[0] > 47 else c[0]) + G
    M.put("bas", t + .01, S.bas(r, 1.6), .15); M.put("bas", t + 2.5 * B, S.bas(r, .9, .7), .10)
    if L["kocok"] and b >= 2:
        for i in range(8): M.put("kocok", t + i * B / 2 + hum(.004), S.kocok(), (.030, .016, .042, .018)[i % 4], .35)
    for e, m in L["MEL"][q]: v = .78 + .22 * (e == 0) + .06 * R.random(); M.put("kalimba", t + e * B + hum(), S.kalimba(m + G, 1.8, v), .20 * v, .20 + .12 * np.sin(m))
    for e, m, d in L["FL"].get(q, []) if b >= 2 else []: M.put("suling", t + e * B, S.suling(m + G, d * B + .22), .055, -.35)
for i, m in enumerate(L["tutup"]): M.put("gitar", END + .022 * i, S.gitar(m + G, 1.6, .9), .27, -.3 + .1 * i)   # akor penutup digulung
for i, m in enumerate(L["atas"]): M.put("kalimba", END + .02 + .14 * i, S.kalimba(m + G, 1.4, 1 - .2 * i), .20 - .07 * i, .2 + .1 * i)
M.put("bas", END, S.bas(L["tutup"][0] + G, 1.2), .15); M.put("pad", END - .3, S.pad([m + G for m in L["pad"]], 1.9), .08)

# ---------- suasana, ruang, master ----------
S.seed(21); al = float(MU.get("alam", 1)); M.put("alam", 0, S.pond(DUR + .5), .052 * al); t = .35
while t < DUR - .4: M.put("alam", t, S.bird(int(R.integers(3))), (.022 + .028 * R.random()) * al, -.6 + 1.2 * R.random()); t += 2.6 + 3.4 * R.random()
for b, w in (("gitar", .22), ("kalimba", .40), ("suling", .55), ("pad", .30)):
    if b in M.bus: M.verb(b, w, 2.0)
M.verb("fx", .07, .5, 5200); ms = [b for b in M.bus if b not in ("fx", "alam")]
for b in ms: M.duck(b, "fx", .26); M.bus[b] *= float(MU.get("keras", .56))
db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); mus = sum(M.bus[b] for b in ms); print("%d bunyi · %d birama @ %.0f bpm · musik %.1f dB · dapur %.1f dB" % (n, NB, 240 / BAR, db(mus[:M.n]), db(M.bus["fx"][:M.n])))
if CEK:  # puncak suara dapur di atas rata-rata musik, sasaran 13–25 dB
    for i, a in enumerate(A): p, q = int(a["t0"] * S.SR), int((a["t0"] + a["len"]) * S.SR); u = 20 * np.log10(np.abs(M.bus["fx"][p:q]).max() + 1e-9) - db(mus[p:q]); print("adegan %2d %-12s dapur di atas musik %5.1f dB %s" % (i + 1, a["nama"], u, "" if 13 <= u <= 25 else "← di luar 13–25" if a["bunyi"] else "(tanpa bunyi)"))
I, tp = M.master(D / "out/audio.wav"); print("master %.1f LUFS · puncak %.1f dBTP · %.2f dtk → %s" % (I, tp, DUR, D / "out/audio.wav"))
