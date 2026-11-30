# Order Terakhir — engines, city ambience, foley, score and voice, all from timeline.json → out/mix.wav (48 kHz stereo)
# Everything is synthesised (numpy/scipy); the only recordings are the ElevenLabs voice lines in voices/.
# Usage: $LIB/.venv/bin/python mix.py
import json, os, subprocess, sys
import numpy as np
from scipy.signal import fftconvolve
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB', '/root/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, brown, thump, heartbeat, compress, limit, click
import soundfile as sf

TL = json.load(open(os.path.join(HERE, 'timeline.json')))
DUR = TL['dur'] + .6
N = int(DUR * SR)
R = np.random.default_rng(41)
SH = {s['n']: s for s in TL['shots']}
VO = {v['id']: v for v in TL['vo']}
EV = TL['ev']
db = lambda x: 10 ** (x / 20)
def bus(): return np.zeros((N, 2))
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)
evs = lambda typ: [e for e in EV if e['type'] == typ]
one = lambda typ: evs(typ)[0]['t']

def ir(dur=1.8, tone=3500, pre=.012, seed=1):
    g = np.random.default_rng(seed); n = int(dur * SR); e = np.exp(-np.arange(n) / SR / (dur / 6.9))
    pad = np.zeros(int(pre * SR)); return np.concatenate([pad, lp(g.standard_normal(n), tone) * e]) / 20, np.concatenate([pad, lp(g.standard_normal(n), tone) * e]) / 20
def reverb(x, wet=.3, **k):
    a, b = ir(**k); l = fftconvolve(x, a); r = fftconvolve(x, b); dry = np.pad(x, (0, len(l) - len(x)))
    return np.stack([dry * (1 - wet) + l * wet * 3, dry * (1 - wet) + r[:len(l)] * wet * 3], 1)
def stereo(x, pan=0.0): return np.stack([x * np.cos((pan + 1) * np.pi / 4) * 1.414, x * np.sin((pan + 1) * np.pi / 4) * 1.414], 1)
def place(buf, st, at, gain=1.0, pan=0.0):
    if st.ndim == 1: st = stereo(st, pan); pan = 0
    s = int(at * SR); e = min(N, s + len(st))
    if s >= N or e <= max(0, s): return
    o = max(0, -s); s = max(0, s)
    buf[s:e] += st[o:o + e - s] * gain
def seg(buf, x, a, b, gain, fade=.3, pan=0.0):
    n = int((b - a) * SR)
    if n <= 0: return
    x = x[:n] if x.ndim == 1 else x[:n]; f = max(1, min(int(fade * SR), n // 2)); e = np.ones(len(x)); e[:f] = np.linspace(0, 1, f); e[-f:] = np.linspace(1, 0, f)
    place(buf, (x * e) if x.ndim == 1 else x * e[:, None], a, gain, pan)

# —— voice ——
def load(path):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'])
    return np.frombuffer(raw, np.float32).astype(np.float64)
vox = bus()
for k, v in VO.items():
    x = load(os.path.join(HERE, 'voices', k + '.mp3')); x = hp(x, 80); x = compress(x / (np.abs(x).max() + 1e-9) * .9, thr=.22, ratio=3)
    if k.startswith('N'): x = x * (db(-20) / rms(x)); st = reverb(x, wet=.08, dur=.8, tone=5000); g = 1                   # Rudi, telling it: close
    elif k == 'P02': x = x * (db(-20) / rms(x)); st = stereo(x, -.25); g = db(1)                                               # whispered right into his ear, dry
    elif k == 'P03': x = x * (db(-20) / rms(x)); st = stereo(x, 0); g = db(1.5)                                                 # flat, dry, nothing else in the world
    elif k == 'P01': x = x * (db(-21) / rms(x)); st = reverb(x, wet=.12, dur=.7, tone=5000); g = 1
    else: x = lp(x, 8000); x = x * (db(-19) / rms(x)); st = reverb(x, wet=.22, dur=1.3, tone=4000); st = st * np.array([.8, 1.15]); g = 1   # Anto, in the street, to the right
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
def engine(d, rpm, v=1.0, seed=1):   # 4-stroke single: one firing pulse every two turns; rpm is a function of time (s)
    n = int(d * SR); tt = np.arange(n) / SR; f = rpm(tt) / 120.0
    ph = np.cumsum(f) / SR; fire = np.diff(np.floor(ph), prepend=0) > 0
    g = np.random.default_rng(seed); pulse = np.zeros(n); pulse[fire] = 1 + .25 * g.standard_normal(fire.sum())
    k = np.exp(-np.arange(int(.03 * SR)) / (.006 * SR)) * np.sin(2 * np.pi * 95 * np.arange(int(.03 * SR)) / SR)
    body = np.convolve(pulse, k)[:n]; buzz = bp(g.standard_normal(n), 300, 1800) * np.convolve(pulse, np.exp(-np.arange(400) / 80))[:n] * .15
    whine = np.sin(2 * np.pi * np.cumsum(f * 8) / SR) * .04
    return lp(body + buzz + whine, 3500) * v
def tires(d, v=1.0): return bp(noise(d), 700, 6000) * v * .35
def traffic(d, v=1.0): return lp(brown(d), 260) * v
def fridge(d): tt = t_(d); return (np.sin(2 * np.pi * 100 * tt) * .5 + np.sin(2 * np.pi * 200 * tt) * .25 + lp(noise(d), 400) * .3) * .4
def ting(v=1.0):
    tt = t_(1.4); x = (np.sin(2 * np.pi * 1568 * tt) * np.exp(-tt / .25) + np.sin(2 * np.pi * 2093 * np.maximum(0, tt - .09)) * np.exp(-np.maximum(0, tt - .09) / .35) * (tt > .09)) * v
    return x * .5
def bark(v=1.0, seed=1):
    g = np.random.default_rng(seed); d = .2; tt = t_(d); f0 = 420 + 60 * g.standard_normal()
    src = np.sign(np.sin(2 * np.pi * f0 * tt * (1 - tt * .8))) * .5 + g.standard_normal(len(tt)) * .4
    return bp(src, 500, 2400) * np.exp(-tt / .06) * (1 - np.exp(-tt / .006)) * v
def horn(d=1.5, v=1.0):
    tt = t_(d); x = sum(np.sign(np.sin(2 * np.pi * f * tt)) for f in (220, 277, 330)) / 3
    return lp(x, 2200) * np.minimum(1, tt / .04) * np.minimum(1, (d - tt) / .1) * v
def tick(v=1.0): return hp(click(1.6, v), 900)
def boom(v=1.0): tt = t_(3.0); return (np.sin(2 * np.pi * (44 - 10 * tt) * tt) * np.exp(-tt / .9) + lp(noise(3.0), 120) * np.exp(-tt / .4) * .6) * v
def drone(d, f=55.0, beat=.3, v=1.0):
    tt = t_(d); x = np.sin(2 * np.pi * f * tt) + .6 * np.sin(2 * np.pi * (f + beat) * tt) + .3 * np.sin(2 * np.pi * f * 1.5 * tt + 1) + .15 * lp(noise(d), 200)
    return x * np.minimum(1, tt / 1.5) * np.minimum(1, (d - tt) / 1.0) * v
def riser(d, f0=110, f1=220, v=1.0):   # bowed, slowly bending up
    tt = t_(d); f = f0 + (f1 - f0) * (tt / d) ** 2; ph = np.cumsum(f) / SR
    x = sum(np.sin(2 * np.pi * ph * h + h) / h for h in (1, 2, 3, 5)) + bp(noise(d), 600, 3000) * .2
    return x * np.minimum(1, tt / 2) * v * .4
def cluster(d=4.0, v=1.0):   # the stinger: a dissonant metallic cluster, then nothing
    tt = t_(d); x = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt / (1.2 + i * .3)) for i, f in enumerate((311, 329.6, 349.2, 466, 493.9)))
    return x * v * .25
def birds(d, v=1.0):
    x = np.zeros(int(d * SR)); g = np.random.default_rng(9)
    for _ in range(int(d * 2.2)):
        at = g.uniform(0, d - .4); tt = t_(.12); f = g.uniform(2800, 4200)
        c = np.sin(2 * np.pi * (f + 900 * np.sin(tt * 60)) * tt) * np.exp(-tt / .04); s = int(at * SR); x[s:s + len(c)] += c * g.uniform(.3, 1)
    return x * v
def spoon(v=1.0):
    x = np.zeros(int(1.2 * SR))
    for i in range(5): tt = t_(.25); c = (np.sin(2 * np.pi * 3100 * tt) + .5 * np.sin(2 * np.pi * 4700 * tt)) * np.exp(-tt / .05); s = int(i * .19 * SR); x[s:s + len(c)] += c * (.6 + .4 * (i % 2))
    return x * v

mus, amb, fx, eng = bus(), bus(), bus(), bus()

# —— engines ——
# Rudi's bike: riding in 1–2; arrives and idles 3–5; rides 6–9; idles at the light 10–14; gone after the black.
ride = lambda base: (lambda tt: base + 600 * np.sin(tt * .7) + 200 * np.sin(tt * 2.3))
seg(eng, engine(SH[2]['b'] + 1, ride(4600), seed=1), 0, SH[2]['b'], 1.0, fade=.6)
a3 = SH[3]['a']; seg(eng, engine(SH[5]['b'] - a3 + 1, lambda tt: np.where(tt < 2.2, 4200 - 2600 * np.clip(tt / 2.2, 0, 1), 1500 + 80 * np.sin(tt * 3))), a3, SH[5]['b'], 1.0, fade=.2)
a6 = SH[6]['a']; th = one('throttle') - a6
seg(eng, engine(SH[9]['b'] - a6 + 1, lambda tt: 5000 + 500 * np.sin(tt * .9) + np.where(tt > th, 1400 * np.clip((tt - th) / .8, 0, 1), 0) * (tt < SH[8]['a'] - a6) - np.where(tt > SH[8]['a'] - a6, 1500, 0), seed=2), a6, SH[9]['b'], 1.0, fade=.15)
seg(eng, tires(SH[9]['b'] - a6 + 1), a6, SH[9]['b'], db(-6))
seg(eng, tires(SH[2]['b'] + 1), 0, SH[2]['b'], db(-8))
a10 = SH[10]['a']; seg(eng, engine(SH[14]['b'] - a10 + 1, lambda tt: 1450 + 60 * np.sin(tt * 2.6), seed=3), a10, SH[14]['b'], db(-2), fade=.2)
# the follower: same kind of bike, further back, a little lower — always the same distance
fo = one('follower'); seg(eng, reverb(lp(engine(SH[9]['b'] - fo + 1, ride(4900), seed=5), 1800), wet=.3, dur=1.0), fo, SH[9]['b'], db(-9), fade=.8)
# Anto pulls up and idles beside them (right)
aa = one('anto_arrive'); place(eng, stereo(engine(SH[14]['a'] - aa, lambda tt: np.where(tt < 1.3, 3800 - 2300 * np.clip(tt / 1.3, 0, 1), 1500 + 70 * np.sin(tt * 3.1)), seed=6), .5), aa, db(-3))
# in shot 8 the gang walls: a slap-back echo on the engine
s8, e8 = int(SH[8]['a'] * SR), int(SH[8]['b'] * SR); eng[s8:e8] += np.roll(eng[s8:e8], int(.045 * SR), 0) * .45

# —— ambience ——
seg(amb, stereo(traffic(DUR)), 0, SH[14]['b'], db(-2), fade=1.0)
seg(amb, stereo(fridge(SH[5]['b'] - SH[3]['a'] + 1)), SH[3]['a'], SH[5]['b'], db(-6), fade=.4)
for e in evs('bark'): place(fx, reverb(bark(seed=int(e['t'] * 10)), wet=.35, dur=.8), e['t'], db(-12))
for e in evs('bump'): place(fx, stereo(lp(thump(1.0, 60), 400)), e['t'], db(-10))
for k in range(int((SH[14]['b'] - SH[10]['a']) / .9)): place(fx, stereo(tick(), .35), SH[10]['a'] + .3 + k * .9, db(-22))   # the crossing signal
seg(amb, stereo(birds(SH[18]['b'] - SH[15]['a'] + 1)), SH[15]['a'], SH[18]['b'], db(-10), fade=.4)
seg(amb, stereo(traffic(SH[18]['b'] - SH[15]['a'] + 1) * .6), SH[15]['a'], SH[18]['b'], db(-8), fade=.4)
place(fx, stereo(spoon(), -.3), SH[15]['a'] + 1.2, db(-16))
place(fx, stereo(engine(4.0, lambda tt: 4500 + 0 * tt, seed=8) * np.minimum(1, np.sin(np.linspace(0, np.pi, int(4.0 * SR))) * 1.5)[:, None][:, 0], .4), SH[15]['a'] + .4, db(-12))   # a motor passing in the morning

# —— foley / events ——
for e in evs('notif'): place(fx, stereo(ting()), e['t'], db(-6))
place(fx, stereo(boom()), one('boom'), db(-2))
place(fx, stereo(horn(1.6), .25), one('horn'), db(-1))

# —— score ——
place(mus, stereo(drone(SH[2]['b'] - SH[1]['a'] + 3, 49, .25)), 0, db(-8))
place(mus, stereo(drone(SH[6]['a'] - SH[3]['a'] + 2, 46.2, .3)), SH[3]['a'], db(-10))
place(mus, stereo(riser(SH[9]['b'] - SH[6]['a'], 92, 150)), SH[6]['a'], db(-6))
for k in range(int((SH[12]['a'] - SH[8]['a']) / .78)): place(mus, stereo(heartbeat()), SH[8]['a'] + .4 + k * .78, db(-6))
place(mus, stereo(riser(SH[12]['a'] - SH[10]['a'], 150, 233)), SH[10]['a'], db(-4))
place(mus, stereo(drone(SH[14]['a'] - SH[12]['a'] + .5, 41.2, .6)), SH[12]['a'], db(-6))
place(mus, stereo(cluster(3.2)), one('green') - .05, db(-6))
place(mus, stereo(drone(SH[18]['b'] - SH[17]['a'], 41.2, .15) * .7), SH[17]['a'], db(-10))

# —— balance and master ——
def arms(x): m = np.abs(x).max(1); on = m > np.abs(x).max() * .02; return rms(x[on]) if on.any() else 1e-9
vox *= db(-18) / arms(vox); mus *= db(-30) / arms(mus); amb *= db(-34) / arms(amb); eng *= db(-31) / arms(eng)
fx *= db(-6) / (np.abs(fx).max() + 1e-9)
for c in range(2): vox[:, c] = limit(vox[:, c], db(-2))
mus *= duck[:, None]; amb *= (1 - (1 - duck) * .5)[:, None]; eng *= (1 - (1 - duck) * .45)[:, None]
mix = vox + mus + amb + fx + eng
def hush(a, b, keep, k=0.0, ramp=.25):   # the world drains out (k = what stays of it)
    s, e = int(a * SR), int(b * SR); r = int(ramp * SR); env = np.ones(e - s) * k; env[:r] = np.linspace(1, k, r)
    global mix
    mix[s:e] = keep[s:e] + (mix[s:e] - keep[s:e]) * env[:, None]
hush(one('green'), one('horn'), vox + mus, k=.08)                     # only her voice, the stinger, his breath
hush(SH[12]['a'], SH[13]['b'], vox + mus + fx, k=.35, ramp=.6)        # the photo: Anto fades to a muffle
hush(SH[0]['a'] + 1.55, SH[0]['b'], vox, k=0, ramp=.05)
fade = np.ones(N); f0 = int((TL['dur'] - 1.0) * SR); fade[f0:] = np.linspace(1, 0, N - f0); mix *= fade[:, None]
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR, subtype='FLOAT')
for name, b_ in [('voice', vox), ('music', mus), ('ambience', amb), ('engines', eng), ('fx', fx), ('mix', mix)]:
    print(f'{name:9s} rms {20 * np.log10(rms(b_) + 1e-12):6.1f} dBFS  peak {20 * np.log10(np.abs(b_).max() + 1e-12):6.1f}')
