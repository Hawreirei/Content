"""Sound for "Pasangan yang Sama" (Hawreirei × Tablet Sketch Explainer).

- Foley is driven by the page (out/events.json): graphite lines, light construction lines, lettering, colouring, lead taps,
  two-finger gestures, plus the film's moments: the chips flying (shatter) and landing, the answer bell, the BUKAN buzz.
- Score: original, C major, 100 bpm (bar = 2.4 s): nylon guitar comping, pizzicato double bass, a soft egg shaker,
  vibraphone accents on each new idea, tubular bells on the payoffs (house rule). Near-silences before "Ketemu!" and
  before the chips fly.
- Narration: vo/el/full.wav (the creator's own voice, 48 kHz from tools/voice_prep.py) at +0.3 s when it exists;
  without it this is the silent draft (score + foley only). Voice ≈10 dB over the music, the music dips 300 Hz–4 kHz.
Run:  LIB=<library> $LIB/.venv/bin/python mix.py   (after: node core/render/events.mjs <film> --size 1080x1920 --out <film>/out/events.json)
"""
import json, os, sys
import numpy as np, soundfile as sf
LIB = os.environ.get('LIB', '/root/lemo-opuscar')
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, bp, lp, hp, add, compress, limit, click, whoosh, thump

HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, 'out', 'events.json')))
DUR = float(D['dur']); EV = D['ev']; N = int(round(DUR * SR))
tt = np.arange(N) / SR
rng = np.random.default_rng(12)
VO_OFF = 0.3
one = lambda k: next((e['t'] for e in EV if e['type'] == k), None)
T_KET, T_SH, T_LAND, T_BUK, T_936, T_WHOLE, T_DONE = (one(k) for k in ('bell', 'shatter', 'land', 'buzz', 'bell2', 'whole', 'done'))
LINES = sorted([e for e in EV if e['type'] == 'line'], key=lambda e: e['t'])

# ---------------- pencil foley (from the Tablet Sketch Explainer demo) ----------------
def activity(kinds):
    a = np.zeros(N); pw = np.zeros(N)
    for e in EV:
        if e['type'] not in kinds: continue
        i0 = int(e['t'] * SR); i1 = min(N, int((e['t'] + max(e['d'], 0.035)) * SR))
        if i1 <= i0: continue
        n = i1 - i0; env = np.ones(n); r = min(n // 3, int(0.01 * SR))
        if r > 0: env[:r] = np.linspace(0, 1, r); env[-r:] = np.linspace(1, 0, r)
        a[i0:i1] += env; pw[i0:i1] += env * e.get('pan', 0)
    pan = np.where(a > 1e-6, pw / np.maximum(a, 1e-6), 0); level = 1 - np.exp(-a * 1.1)
    k = int(0.015 * SR); ker = np.ones(k) / k
    return np.convolve(level, ker, 'same'), np.convolve(pan, ker, 'same')

def tooth_noise(lo, hi, grain_hz, depth, seed):
    r = np.random.default_rng(seed); x = bp(r.standard_normal(N), lo, hi, 2)
    g = lp(np.abs(r.standard_normal(N)), grain_hz, 1); g = g / (np.percentile(g, 95) + 1e-9)
    return x * ((1 - depth) + depth * np.clip(g, 0, 2.5))

def hand(rate, seed, sharp=1.0):
    r = np.random.default_rng(seed); ph = np.cumsum(rate * (1 + 2.5 * lp(r.standard_normal(N), 3, 1)) / SR) * 2 * np.pi
    return (0.5 + 0.5 * np.abs(np.sin(ph))) ** sharp

def pan_st(x, pan):
    th = (pan + 1) * np.pi / 4; return np.stack([x * np.cos(th), x * np.sin(th)], 1)

fol = np.zeros((N, 2))
lv, pn = activity(['pencil']); fol += pan_st(tooth_noise(700, 4200, 380, 0.9, 1) * hand(5, 2) * lv, pn * 0.55) * 0.28
lv, pn = activity(['light']); fol += pan_st(tooth_noise(1400, 5200, 500, 0.9, 3) * hand(7, 4) * lv, pn * 0.55) * 0.11
lv, pn = activity(['write']); fol += pan_st(tooth_noise(900, 4800, 450, 0.92, 5) * hand(10, 6, 1.6) * lv, pn * 0.55) * 0.27
lv, pn = activity(['color', 'erase']); fol += pan_st(tooth_noise(320, 2600, 220, 0.75, 7) * hand(13, 8, 2.0) * lv, pn * 0.55) * 0.23

def chime(f0, d=2.0):
    x = np.arange(int(d * SR)) / SR
    s = sum(a * np.sin(2 * np.pi * f0 * r * x) * np.exp(-k * x) for r, k, a in ((1, 2.2, 1), (2.0, 3.4, .45), (3.01, 5, .25)))
    s[:96] *= np.linspace(0, 1, 96); return s / np.abs(s).max()

for e in EV:
    t, d, p = e['t'], e['d'], e.get('pan', 0)
    k = e['type']
    if k == 'tap': add(fol, hp(click(pitch=0.7 + rng.random() * 0.25, v=1.0), 1800) * 0.035, t, 1.0, p * 0.5)
    elif k in ('gesture', 'punch'):
        n = int(d * SR)
        if n < 64: continue
        x = lp(hp(rng.standard_normal(n), 150), 1300, 2); u = np.linspace(0, 1, n); env = np.sin(np.pi * u) ** 1.5
        g = np.stack([x * env, np.roll(x, 211) * env], 1) * (0.05 if k == 'gesture' else 0.08)
        i0 = int(t * SR); i1 = min(N, i0 + n); fol[i0:i1] += g[:i1 - i0]
    elif k == 'shatter':   # the colour cracking off the page, then 72 little paper ticks in flight
        add(fol, hp(click(pitch=0.55, v=1.0), 500) * 0.12, t, 1.0, -0.2)
        for j in range(72):
            tk = t + (71 - j) * 0.011 + 0.55 + rng.uniform(-0.01, 0.01)
            add(fol, hp(click(pitch=1.4 + rng.random() * 0.8, v=1.0), 1500) * rng.uniform(0.02, 0.045), tk, 1.0, 0.4 + rng.uniform(-0.2, 0.2))
        n = int(d * SR); x = bp(rng.standard_normal(n), 900, 5000, 2) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2
        add(fol, x / (np.abs(x).max() + 1e-9) * 0.05, t, 1.0, 0.2)
    elif k == 'land': add(fol, thump(0.5, 70) * 0.12, t, 1.0, 0.4)
    elif k == 'buzz':
        n = int(0.42 * SR); x = np.arange(n) / SR
        s = (np.sign(np.sin(2 * np.pi * 98 * x)) * .5 + np.sin(2 * np.pi * 104 * x)) * np.exp(-x * 6)
        add(fol, lp(s, 1100) * 0.10, t, 1.0, 0)
    elif k in ('bell', 'bell2'): add(fol, chime(1046.5 if k == 'bell' else 1318.5) * 0.10, t, 1.0, p)
room = lp(rng.standard_normal(N), 420, 2) * 0.003
fol += np.stack([room, np.roll(room, 1013)], 1)

# ---------------- score ----------------
BEAT = 0.6; BAR = 4 * BEAT
CH = {'C': ([48, 55, 59, 64], 36, 43), 'Am': ([45, 52, 55, 60], 33, 40), 'Dm': ([50, 57, 60, 65], 38, 45), 'G': ([43, 50, 53, 60], 31, 38),
      'F': ([53, 57, 60, 64], 41, 48), 'Em': ([52, 55, 59, 62], 40, 47), 'G7': ([43, 50, 53, 59], 31, 38)}
CHART = ['C', 'Am', 'Dm', 'G', 'C', 'Am', 'F', 'G7', 'Em', 'Am', 'Dm', 'G']
END = (T_DONE or DUR - 2) + 0.4
QUIET = [(a - 0.55, a) for a in (T_KET, T_SH) if a]
quiet = lambda t: any(a <= t < b for a, b in QUIET)
ev = []
gpat = [[1, 3, 4, 6], [1, 3, 5, 6]]
nb = int(END / BAR) + 1
for b in range(nb):
    t0 = b * BAR; name = CHART[b % len(CHART)]; vo, root, fifth = CH[name]
    sparse = t0 < 8.0                      # the hook: guitar only, sparse
    if not sparse:
        for beat, pch in ((0, root), (2, fifth)):
            t = t0 + beat * BEAT
            if not quiet(t) and t < END: ev.append((t, 'contrabass_pizz', pch, BEAT * 1.5, 0.6, -0.05, 0.95))
    for k in gpat[b % 2]:
        t = t0 + k / 2 * BEAT
        if t < 0.5 or quiet(t) or t >= END or (sparse and k not in (1, 4)): continue
        for j, pch in enumerate(vo): ev.append((t + j * 0.011, 'guitar_nylon', pch + 12, 0.3, 0.3 + 0.05 * (k % 2), -0.18 + j * 0.06, 0.6))
for i in range(int(END / (BEAT / 2))):
    t = i * BEAT / 2
    if t < 8.0 or quiet(t) or t > END - 0.4: continue
    ev.append((t, 'world_perc', 'egg_shaker_soft', 0.2, 0.18 + 0.08 * (i % 2), 0.3, 0.45))
# landings: the answer, the chips landing, 936, the whole page, the end
for T, chord in [(T_KET, 'C'), (T_LAND, 'F'), (T_936, 'C'), (T_WHOLE, 'F'), (T_DONE, 'C')]:
    if T is None: continue
    vo, root, _ = CH[chord]
    for j, pch in enumerate(vo + [vo[1] + 12]): ev.append((T + j * 0.03, 'guitar_nylon', pch + 12, 1.8, 0.45, -0.25 + j * 0.1, 0.7))
    ev.append((T, 'contrabass_pizz', root, 1.4, 0.7, 0, 1.0))
for T, pch in [(T_KET + 0.05, 72), (T_936 + 0.05 if T_936 else None, 76), (T_DONE, 72)]:
    if T is None: continue
    ev.append((T, 'tubular_bells', pch, 2.5, 0.32, 0.1, 0.6))
vib = [64, 67, 69, 72, 71, 67, 74, 72, 69, 76, 74, 72, 67, 71, 72]
for i, e in enumerate(LINES[1:], 1):
    ev.append((e['t'], 'vibraphone', vib[i % len(vib)] + 12, 1.4, 0.26, 0.25, 0.55))
S.seed(11)
music = S.render(ev, dur=DUR + 3, master=False)
music = S.room(music, size=0.3, mix=0.16)[:N]
if len(music) < N: music = np.vstack([music, np.zeros((N - len(music), 2))])
music *= np.clip((DUR - tt) / 1.6, 0, 1)[:, None] ** 1.3

# ---------------- narration (when recorded) ----------------
voice = np.zeros((N, 2)); speak = np.zeros(N)
vp = os.path.join(HERE, 'vo', 'el', 'full.wav')
if os.path.exists(vp):
    x, sr = sf.read(vp)
    if x.ndim > 1: x = x.mean(1)
    assert sr == SR, 'run tools/voice_prep.py first (48 kHz)'
    x = hp(x, 80); x = compress(x / (np.abs(x).max() + 1e-9) * 0.6, thr=0.18, ratio=3.0)
    s = int(round(VO_OFF * SR)); b = min(N, s + len(x)); voice[s:b] += np.stack([x[:b - s]] * 2, 1)
    env = np.abs(voice[:, 0]); k = int(0.25 * SR); env = np.convolve(env, np.ones(k) / k, 'same')
    speak = np.clip(env / (np.percentile(env[env > 1e-4], 60) + 1e-9), 0, 1)
else:
    for e in LINES:   # silent draft: duck as if speaking, so the balance matches the voiced cut
        speak[int(e['t'] * SR):min(N, int((e['t'] + e['d']) * SR))] = 0.6
k = int(0.12 * SR); speak = np.convolve(speak, np.ones(k) / k, 'same')
mid = np.stack([bp(music[:, c], 300, 4000, 2) for c in (0, 1)], 1)
music = music - mid * (0.55 * speak)[:, None]
music *= (1 - 0.40 * speak)[:, None]
if voice.any():
    rms = lambda x, m: np.sqrt(np.mean(x[m] ** 2) + 1e-12); on = speak > 0.5
    voice *= 10 ** (10 / 20) * rms(music.mean(1), on) / rms(voice.mean(1), voice.mean(1) != 0)
mix = voice + music + fol * (1 - 0.35 * speak)[:, None] * 0.9
mix = np.stack([compress(mix[:, 0], thr=0.35, ratio=2.2), compress(mix[:, 1], thr=0.35, ratio=2.2)], 1)
mix = np.stack([limit(mix[:, 0]), limit(mix[:, 1])], 1)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
print('mix', mix.shape, 'peak', round(float(np.abs(mix).max()), 3), 'voice' if voice.any() else 'silent draft')
cr = S.credits(['guitar_nylon', 'contrabass_pizz', 'world_perc', 'vibraphone', 'tubular_bells'])
open(os.path.join(HERE, 'out', 'instruments.txt'), 'w').write('\n'.join(cr) if isinstance(cr, list) else str(cr))
