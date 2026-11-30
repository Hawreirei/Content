# Sirup Merah — dusk field, the lamp-lit house, the clink of ice, a thin sweet gamelan; all from timeline.json → out/mix.wav (48 kHz stereo)
# Everything is synthesised (numpy/scipy); the only recordings are the ElevenLabs voice lines in voices/.
# Usage: $LIB/.venv/bin/python mix.py
import json, os, subprocess, sys
import numpy as np
from scipy.signal import fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB', '/root/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, bp, lp, hp, noise, brown, thump, creak, whoosh, heartbeat, compress, limit, click
import soundfile as sf

TL = json.load(open(os.path.join(HERE, 'timeline.json')))
DUR = TL['dur'] + .6
N = int(DUR * SR)
SH = {s['n']: s for s in TL['shots']}
VO = {v['id']: v for v in TL['vo']}
EV = TL['ev']
db = lambda x: 10 ** (x / 20)
def bus(): return np.zeros((N, 2))
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
evs = lambda typ: [e for e in EV if e['type'] == typ]
one = lambda typ, k=0: evs(typ)[k]['t']

def ir(dur=1.8, tone=3500, pre=.012, seed=1):
    g = np.random.default_rng(seed); n = int(dur * SR); e = np.exp(-np.arange(n) / SR / (dur / 6.9))
    pad = np.zeros(int(pre * SR)); return np.concatenate([pad, lp(g.standard_normal(n), tone) * e]) / 20, np.concatenate([pad, lp(g.standard_normal(n), tone) * e]) / 20
def reverb(x, wet=.3, **k):
    a, b = ir(**k); l = fftconvolve(x, a); r = fftconvolve(x, b); dry = np.pad(x, (0, len(l) - len(x)))
    return np.stack([dry * (1 - wet) + l * wet * 3, dry * (1 - wet) + r[:len(l)] * wet * 3], 1)
def stereo(x, pan=0.0): return np.stack([x * np.cos((pan + 1) * np.pi / 4) * 1.414, x * np.sin((pan + 1) * np.pi / 4) * 1.414], 1)
def place(buf, st, at, gain=1.0, pan=0.0):
    if st.ndim == 1: st = stereo(st, pan)
    s = int(at * SR); e = min(N, s + len(st))
    if s >= N or e <= max(0, s): return
    o = max(0, -s); s = max(0, s)
    buf[s:e] += st[o:o + e - s] * gain
def seg(buf, x, a, b, gain, fade=.3, pan=0.0):
    n = int((b - a) * SR)
    if n <= 0: return
    x = x[:n]; f = max(1, min(int(fade * SR), n // 2)); e = np.ones(len(x)); e[:f] = np.linspace(0, 1, f); e[-f:] = np.linspace(1, 0, f)
    place(buf, (x * e) if x.ndim == 1 else x * e[:, None], a, gain, pan)
def load(path):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'])
    return np.frombuffer(raw, np.float32).astype(np.float64)

# —— voice ——
vox = bus()
def prep(name, target):
    x = load(os.path.join(HERE, 'voices', name + '.mp3')); x = hp(x, 80); x = compress(x / (np.abs(x).max() + 1e-9) * .9, thr=.22, ratio=3)
    return x * (db(target) / rms(x))
for k, v in VO.items():
    f = v['file']
    if f.startswith('N'): st = reverb(prep(f, -20), wet=.07, dur=.7, tone=5000); g = 1                         # Dimas, telling it: close
    elif f == 'L01': st = stereo(prep(f, -20), .1); g = db(.5)                                                  # sweet, near, dry
    elif f == 'L02':                                                                                            # both of her at once
        young = prep('L02', -20); old = lp(prep('L02x', -21), 5000)
        n = max(len(young), len(old) + int(.04 * SR)); mixd = np.zeros(n); mixd[:len(young)] += young; o = int(.04 * SR); mixd[o:o + len(old)] += old * db(-2)
        st = reverb(mixd, wet=.12, dur=1.0, tone=4000); g = db(.5)
    elif f == 'D01': st = reverb(prep(f, -21), wet=.12, dur=.9, tone=4500); g = 1
    else: st = reverb(prep(f, -20), wet=.14, dur=1.0, tone=4500); st = st * np.array([1.12, .86]); g = 1      # Riko, beside him (left)
    place(vox, st, v['t'], g)
act = np.zeros(N)
for v in VO.values(): s, e = int((v['t'] - .1) * SR), int((v['t'] + v['d'] + .15) * SR); act[max(0, s):min(N, e)] = 1
def smooth(x, att=.12, rel=.45):
    y = np.zeros_like(x); a, r = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); e = 0.0
    for i in range(0, len(x), 64):
        c = x[i]; e = a * e + (1 - a) * c if c > e else r ** 64 * e + (1 - r ** 64) * c; y[i:i + 64] = e
    return y
duck = 1 - smooth(act) * (1 - db(-9))

# —— sound sources ——
def clink(v=1.0):   # the motif: ice against a gelas belimbing — always this exact sound
    g = np.random.default_rng(77); d = 1.2; tt = t_(d)
    x = sum(a * np.sin(2 * np.pi * f * tt + ph) * np.exp(-tt / tau) for f, a, tau, ph in [(2652, .7, .32, .3), (4118, .5, .22, 1.1), (5376, .35, .14, 2.0), (7012, .2, .09, .7), (1530, .2, .4, .1)])
    x += hp(g.standard_normal(len(tt)), 3000) * np.exp(-tt / .003) * .6
    for at, k in [(.11, .35), (.19, .2), (.26, .12)]:   # the ice settling
        s = int(at * SR); n2 = len(tt) - s; t2 = tt[:n2]; x[s:] += k * sum(np.sin(2 * np.pi * f * t2) * np.exp(-t2 / .05) for f in (3320, 5100))
    return x * v * .45
def whistle(d=1.3, v=1.0):   # pea whistle: a trilled high tone and breath
    tt = t_(d); trill = 1 + .5 * np.sin(2 * np.pi * 34 * tt); f = 2950 + 60 * np.sin(2 * np.pi * 34 * tt)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * trill + bp(noise(d), 2000, 6000) * .25
    env = np.minimum(1, tt / .03) * np.minimum(1, (d - tt) / .12); env[int(.25 * SR):int(.33 * SR)] *= .15   # two blasts
    return x * env * v * .5
def crickets(d, v=1.0, seed=3):
    g = np.random.default_rng(seed); x = np.zeros(int(d * SR)); tt = t_(.02)
    for c in range(4):
        f, rate, ph = g.uniform(4200, 5200), g.uniform(2.8, 4.2), g.uniform(0, 1)
        chirp = np.sin(2 * np.pi * f * tt) * np.sin(np.pi * tt / .02)
        for k in range(int(d * rate)):
            at = (k + ph) / rate
            for j in range(3):
                s = int((at + j * .028) * SR)
                if s + len(chirp) < len(x): x[s:s + len(chirp)] += chirp * g.uniform(.4, 1) * (.5 + .5 * (c % 2))
    return x * v
def wind(d, v=1.0): return lp(brown(d), 380) * v
def kids(d, v=1.0, seed=5):   # far shouts across the field: formant-ish noise bursts
    g = np.random.default_rng(seed); x = np.zeros(int(d * SR))
    for _ in range(int(d * 1.4)):
        at, l = g.uniform(0, d - .6), g.uniform(.15, .45); n = int(l * SR); tt = np.arange(n) / SR
        f0 = g.uniform(260, 420) * (1 + .3 * np.sin(np.pi * tt / l)); src = np.sign(np.sin(2 * np.pi * np.cumsum(f0) / SR)) * .4 + g.standard_normal(n) * .3
        y = bp(src, 700, 2600) * np.sin(np.pi * tt / l); s = int(at * SR); x[s:s + n] += y * g.uniform(.3, 1)
    return lp(x, 3000) * v
def kick(v=1.0): return lp(thump(1.0, 90), 700) * v
def gong(f, d=2.6, v=1.0, det=1.006):   # a metallophone bar with its out-of-tune twin (ombak), slightly sour
    tt = t_(d); x = 0
    for ff in (f, f * det):
        x = x + np.sin(2 * np.pi * ff * tt) * np.exp(-tt / 1.1) + .35 * np.sin(2 * np.pi * ff * 2.76 * tt) * np.exp(-tt / .4) + .12 * np.sin(2 * np.pi * ff * 5.4 * tt) * np.exp(-tt / .15)
    return x * np.minimum(1, tt / .004) * v * .3
PELOG = [293.7, 311.1, 349.2, 440.0, 466.2, 587.3]
def gamelan(d, seed=2, tempo=.62, v=1.0, det=1.006):
    g = np.random.default_rng(seed); x = np.zeros(int(d * SR) + SR * 4); pat = [3, 4, 2, 0, 2, 4, 5, 4, 3, 1, 0, 1]
    k = 0; at = 0.0
    while at < d:
        f = PELOG[pat[k % len(pat)]]; y = gong(f, v=1 if k % 4 == 0 else .6, det=det); s = int(at * SR); x[s:s + len(y)] += y
        if k % 4 == 0: y2 = gong(f / 2, 3.5, .5, det); x[s:s + len(y2)] += y2
        at += tempo; k += 1
    return x[:int(d * SR)] * v
def drone(d, f=55.0, beat=.3, v=1.0):
    tt = t_(d); x = np.sin(2 * np.pi * f * tt) + .6 * np.sin(2 * np.pi * (f + beat) * tt) + .3 * np.sin(2 * np.pi * f * 1.5 * tt + 1) + .15 * lp(noise(d), 200)
    return x * np.minimum(1, tt / 1.5) * np.minimum(1, (d - tt) / 1.0) * v
def cluster(d=4.0, v=1.0):
    tt = t_(d); x = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt / (1.4 + i * .3)) for i, f in enumerate((293.7, 311.1, 329.6, 466.2, 493.9)))
    return (x + lp(noise(d), 160) * np.exp(-tt / .5) * 1.5) * v * .25
def tick(v=1.0): return hp(click(.9, v), 1200)
def fan(d, v=1.0):   # an old standing fan: motor hum and a creak each turn
    tt = t_(d); x = (np.sin(2 * np.pi * 100 * tt) * .3 + lp(noise(d), 500) * .4) * (1 + .2 * np.sin(2 * np.pi * .5 * tt))
    for k in range(int(d / 2)): c = creak(.5); s = int((k * 2 + .7) * SR); x[s:s + len(c)] += c[:max(0, len(x) - s)] * .25
    return x * v
def spoon(v=1.0):
    x = np.zeros(int(2.2 * SR)); g = np.random.default_rng(4)
    for i in range(9): tt = t_(.2); c = (np.sin(2 * np.pi * 3300 * tt) + .5 * np.sin(2 * np.pi * 5200 * tt)) * np.exp(-tt / .04); s = int(i * .22 * SR); x[s:s + len(c)] += c * g.uniform(.3, .8)
    return x * v
def cloth(v=1.0): w = whoosh(.45, 1.0); return hp(w, 900) * v
def swell(d, v=1.0): tt = t_(d); return lp(noise(d), 900) * (tt / d) ** 3 * v

mus, amb, fx = bus(), bus(), bus()
S = lambda n, e='a': SH[n][e]

# —— ambience: dusk outside (1–11, 22–28), the house at night (12–20) ——
dusk_a, dusk_b = 0, S(11, 'b')
seg(amb, stereo(wind(dusk_b + 1)), dusk_a, dusk_b, db(-6), fade=.8)
cr = crickets(DUR, seed=3); cs = one('crickets_stop')
crk = np.ones(N); i0, i1 = int(cs * SR), int((cs + .25) * SR); crk[i0:i1] = np.linspace(1, 0, i1 - i0); crk[i1:] = 0
seg(amb, stereo(cr * crk[:len(cr)], -.2), 0, S(11, 'b'), db(-2), fade=.6)
seg(amb, stereo(kids(S(2, 'b') + 1) * 1.0, .3), 0, S(2, 'b'), db(-5), fade=.6)
seg(amb, stereo(kids(S(8, 'b') - S(5) + 1, seed=7), .4), S(5), S(8, 'b'), db(-9), fade=.4)
for k in range(5): place(fx, stereo(kick(), .3), .25 + k * .7 if k < 1 else .2 + k * .55, db(-14))   # the last kicks before the whistle
place(fx, stereo(whistle(), .35), one('whistle'), db(-4))
for k in range(3): place(fx, stereo(creak(1.0 - k * .2), -.4), one('door') + k * .19, db(-10))
# inside: fan, clock, faint crickets beyond the walls
ia, ib = S(12), S(20, 'b')
seg(amb, stereo(fan(ib - ia + 1) * 1.0, .4), ia, S(17, 'b'), db(-8), fade=.5)
seg(amb, stereo(lp(crickets(ib - ia + 1, seed=9), 2500), -.5), ia, S(18), db(-12), fade=.5)
for k in range(int((S(18) - ia) / 1.0)): place(fx, stereo(tick(), -.3), ia + .4 + k * 1.0, db(-24))   # the clock stops when he reaches the rack
# weeks later: the same field, thinner
la, lb = S(22), S(28, 'b')
seg(amb, stereo(wind(lb - la + 1)), la, lb, db(-6), fade=.6)
seg(amb, stereo(crickets(lb - la + 1, seed=11), -.2), la, lb, db(-3), fade=.6)
seg(amb, stereo(kids(S(23, 'b') - la + 1, seed=13), .3), la, S(23, 'b'), db(-10), fade=.5)
for e in evs('whistle')[1:]: place(fx, stereo(whistle(), .35), e['t'], db(-6) * e.get('k', 1))
for k in range(3): place(fx, stereo(creak(1.0 - k * .2), -.4), one('door', 1) + k * .19, db(-10))
place(fx, stereo(spoon(), .2), one('spoon'), db(-16))

# —— the motif ——
for e in evs('clink'): place(fx, stereo(clink(), .1), e['t'], db(-3) * e.get('k', 1))
place(fx, stereo(cloth(), -.3), one('cloth'), db(-6))

# —— score ——
place(mus, stereo(gamelan(S(11) - .3, tempo=.62)), .8, db(-4))                                           # sweet, a little sour
place(mus, stereo(lp(thump(1.0, 55), 300)), one('title'), db(-6))
place(mus, stereo(drone(S(18) - S(12) + 1, 46.2, .3)), S(12), db(-8))
place(mus, stereo(swell(S(19) - S(16))), S(16), db(-10))
for k in range(int((S(19) - S(17)) / .82)): place(mus, stereo(heartbeat()), S(17) + .3 + k * .82, db(-6))
place(mus, stereo(cluster(4.0)), one('sting') - .03, db(-2))
place(mus, stereo(drone(S(22) - S(21) + .5, 41.2, .2) * .6), S(21), db(-12))
place(mus, stereo(gamelan(S(99) - S(25) + .5, seed=4, tempo=.66, det=1.012)), S(25) + .4, db(-8))   # it starts again, more out of tune

# —— balance and master ——
def arms(x): m = np.abs(x).max(1); on = m > np.abs(x).max() * .02; return rms(x[on]) if on.any() else 1e-9
vox *= db(-18) / arms(vox); mus *= db(-29) / arms(mus); amb *= db(-33) / arms(amb)
fx *= db(-5) / (np.abs(fx).max() + 1e-9)
for c in range(2): vox[:, c] = limit(vox[:, c], db(-2))
mus *= duck[:, None]; amb *= (1 - (1 - duck) * .5)[:, None]
mix = vox + mus + amb + fx
def hush(a, b, keep, k=0.0, ramp=.25):
    s, e = int(a * SR), int(b * SR); r = max(1, int(ramp * SR)); env = np.ones(e - s) * k; env[:r] = np.linspace(1, k, r)
    global mix
    mix[s:e] = keep[s:e] + (mix[s:e] - keep[s:e]) * env[:, None]
hush(S(18) + .4, S(20, 'b'), vox + fx + mus, k=.0, ramp=.5)            # the house holds its breath: only the cloth, the sting, her voice
hush(S(0), S(0, 'b'), fx, k=0, ramp=.05)                                # black: only the clink
fade = np.ones(N); f0 = int((TL['dur'] - 1.2) * SR); fade[f0:] = np.linspace(1, 0, N - f0); mix *= fade[:, None]
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR, subtype='FLOAT')
for name, b_ in [('voice', vox), ('music', mus), ('ambience', amb), ('fx', fx), ('mix', mix)]:
    print(f'{name:9s} rms {20 * np.log10(rms(b_) + 1e-12):6.1f} dBFS  peak {20 * np.log10(np.abs(b_).max() + 1e-12):6.1f}')
