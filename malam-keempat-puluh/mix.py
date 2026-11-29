# Malam Keempat Puluh — score, ambience, foley and voice, all from timeline.json → out/mix.wav (48 kHz stereo)
# Everything here is synthesised (numpy/scipy); the only recordings are the ElevenLabs voice lines in voices/.
# Usage: $LIB/.venv/bin/python mix.py
import json, os, subprocess, sys
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB', '/root/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, brown, whoosh, thump, step, heartbeat, compress, limit, add
import soundfile as sf

TL = json.load(open(os.path.join(HERE, 'timeline.json')))
DUR = TL['dur'] + .6
N = int(DUR * SR)
R = np.random.default_rng(40)
SH = {s['n']: s for s in TL['shots']}
VO = {v['id']: v for v in TL['vo']}
EV = TL['ev']
db = lambda x: 10 ** (x / 20)
def bus(): return np.zeros((N, 2))
def rms(x): return np.sqrt(np.mean(x ** 2) + 1e-12)

# —— reverb: decaying filtered noise IR, stereo ——
def ir(dur=1.8, tone=3500, pre=.012, seed=1):
    g = np.random.default_rng(seed); n = int(dur * SR)
    e = np.exp(-np.arange(n) / SR / (dur / 6.9))
    L = lp(g.standard_normal(n), tone) * e; Rr = lp(g.standard_normal(n), tone) * e
    pad = np.zeros(int(pre * SR)); return np.concatenate([pad, L]) / 20, np.concatenate([pad, Rr]) / 20
def reverb(x, wet=.3, **k):
    a, b = ir(**k); l = fftconvolve(x, a)[:len(x) + len(a)]; r = fftconvolve(x, b)[:len(x) + len(b)]
    dry = np.pad(x, (0, len(l) - len(x)))
    return np.stack([dry * (1 - wet) + l * wet * 3, dry * (1 - wet) + r * wet * 3], 1)
def place(buf, st, at, gain=1.0, pan=0.0):
    s = int(at * SR); e = min(N, s + len(st))
    if s >= N: return
    lg, rg = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414
    buf[s:e, 0] += st[:e - s, 0] * gain * lg; buf[s:e, 1] += st[:e - s, 1] * gain * rg

# —— voice ——
def load(path):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'])
    return np.frombuffer(raw, np.float32).astype(np.float64)
vox = bus()
for k, v in VO.items():
    x = load(os.path.join(HERE, 'voices', k + '.mp3'))
    x = hp(x, 70); x = compress(x / (np.abs(x).max() + 1e-9) * .9, thr=.22, ratio=3)
    if k.startswith('N'):                       # Bayu, telling it: close, a little room
        x = x * (db(-20) / rms(x)); st = reverb(x, wet=.1, dur=.9, tone=5000); pan, g = 0, 1
    elif k.startswith('D'):                     # Pak Darmo, in the world: lowpassed, more room
        x = lp(x, 7000); x = x * (db(-21) / rms(x)); st = reverb(x, wet=.2, dur=1.2, tone=4000); pan, g = .08, 1
    elif k in ('S01', 'S02'):                   # Simbah: from behind-left, breathy, a doubled tail
        x = lp(hp(x, 180), 5200); x = x * (db(-22) / rms(x))
        x = x + np.pad(x, (int(.027 * SR), 0))[:len(x)] * db(-9)
        st = reverb(x, wet=.5, dur=2.8, tone=3000, seed=3); pan = -.45; g = db(-2.5) if k == 'S02' else db(-4)   # nearer the second time
    else:                                       # S03, the other Bayu: far off, from the house, too calm
        x = lp(hp(x, 260), 3000); x = x * (db(-24) / rms(x)); st = reverb(x, wet=.55, dur=2.2, tone=2500, seed=5); pan, g = .35, 1
    place(vox, st, v['t'], g, pan)

# voice activity → ducking envelope for music and ambience
act = np.zeros(N)
for v in VO.values():
    s, e = int((v['t'] - .1) * SR), int((v['t'] + v['d'] + .15) * SR); act[max(0, s):min(N, e)] = 1
def smooth(x, att=.12, rel=.45):
    y = np.zeros_like(x); a, r = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); e = 0.0
    step_ = 64
    for i in range(0, len(x), step_):
        c = x[i]; e = a * e + (1 - a) * c if c > e else r ** step_ * e + (1 - r ** step_) * c; y[i:i + step_] = e
    return y
duck = 1 - smooth(act) * (1 - db(-9))

# —— instruments ——
PELOG = [0, 120, 270, 540, 670, 785, 950]
def pel(deg, f0=286.0):
    o, d = divmod(deg, 7); return f0 * 2 ** (o + PELOG[d] / 1200)
def metal(f, d=3.2, v=1.0, ombak=3.2, sumbang=0):
    """saron/gender-like bar: inharmonic partials, a beating twin (ombak), a mallet tick"""
    f = f * 2 ** (sumbang / 1200); tt = t_(d)
    x = sum(a * np.sin(2 * np.pi * f * m * tt + R.random() * 6) * env_exp(d, d / (1 + m * 1.8)) for m, a in [(1, 1), (2.76, .42), (5.4, .18), (8.93, .06)])
    x += .75 * np.sin(2 * np.pi * (f + ombak) * tt) * env_exp(d, d / 2.6)
    tick = hp(noise(.02), 2500) * env_exp(.02, .003) * .5; x[:len(tick)] += tick   # mallet
    return norm(x) * v
def gong(f=52.0, d=7.0, v=1.0):
    tt = t_(d); x = np.zeros_like(tt)
    for m, a, tau in [(1, 1, 3.2), (1.007, .8, 3.0), (2.02, .35, 1.8), (2.94, .25, 1.2), (4.1, .12, .7)]:
        x += a * np.sin(2 * np.pi * f * m * tt) * env_exp(d, tau)
    x *= (1 - np.exp(-tt / .04)); x += lp(noise(d), 300) * env_exp(d, .05) * .4
    return norm(x) * v
def kentongan(v=1.0):
    d = .45; tt = t_(d)
    x = sum(a * np.sin(2 * np.pi * f * tt) * env_exp(d, tau) for f, a, tau in [(540, 1, .09), (1190, .5, .05), (1830, .25, .03), (330, .35, .12)])
    x += bp(noise(d), 800, 3000) * env_exp(d, .006) * .6
    return norm(x) * v
def drone(d, f=55.0, v=1.0, beat=.35):
    tt = t_(d)
    x = sum(a * np.sin(2 * np.pi * f * m * tt + np.sin(2 * np.pi * .07 * m * tt)) for m, a in [(1, .5), (2, .35), (3, .18), (1.5, .12)])
    x += .3 * np.sin(2 * np.pi * (f * 4 + beat) * tt) + .25 * np.sin(2 * np.pi * (f * 4.0595) * tt)   # metal shimmer, slightly off
    x += lp(brown(d), 500) * .4
    e = np.minimum(1, tt / 1.5) * np.minimum(1, (d - tt) / 1.5)
    return norm(x) * e * v
def bowed(d, freqs, v=1.0, att=.8):
    tt = t_(d); x = sum(np.sin(2 * np.pi * f * tt + 3 * np.sin(2 * np.pi * (.3 + i * .07) * tt)) for i, f in enumerate(freqs))
    x = x * (1 + .3 * bp(noise(d), 30, 90)[:len(tt)] * 20)   # rough bow
    e = np.minimum(1, tt / att) * np.minimum(1, (d - tt) / .3)
    return norm(x) * e * v
def chirp_bed(d, rate=1.0, v=1.0, seed=2):
    """crickets: several insects, each a trill of short sine pulses at its own pitch, pan and rhythm"""
    g = np.random.default_rng(seed); out = np.zeros((int(d * SR), 2))
    for k in range(7):
        f = 4200 + k * 160 + g.random() * 90; pan = g.random() * 1.6 - .8; per = .45 + g.random() * .5; t0 = g.random() * per
        p = t_(.022); pulse = np.sin(2 * np.pi * f * p) * np.sin(np.pi * p / .022) ** 2
        tr = np.zeros(int(.16 * SR))
        for j in range(3): s = int(j * .045 * SR); tr[s:s + len(pulse)] += pulse
        tt = t0
        while tt < d - .2:
            s = int(tt * SR); a = (.5 + .5 * g.random()) * v / 7
            out[s:s + len(tr), 0] += tr * a * np.cos((pan + 1) * np.pi / 4); out[s:s + len(tr), 1] += tr * a * np.sin((pan + 1) * np.pi / 4)
            tt += per / rate * (.85 + .3 * g.random())
    return out
def wind(d, v=1.0, bamboo=False):
    tt = t_(d); x = lp(brown(d), 380) * (.6 + .4 * np.sin(2 * np.pi * .11 * tt + 1) * np.sin(2 * np.pi * .043 * tt))
    if bamboo: x += bp(noise(d), 900, 2400) * (np.clip(np.sin(2 * np.pi * .23 * tt), 0, 1) ** 3) * .25
    return np.stack([x, np.roll(x, 2400)], 1) * v
def flame(d, v=1.0):
    tt = t_(d); x = hp(noise(d), 1800) * .25 * (.7 + .3 * np.sin(2 * np.pi * 3.1 * tt))
    crack = (R.random(len(tt)) > .9993) * 1.0; x += bp(np.convolve(crack, np.exp(-np.arange(200) / 30), 'same'), 1500, 6000) * .8
    return np.stack([x, x], 1) * v
def puff(v=1.0):
    d = .4; x = lp(noise(d), 900) * np.sin(np.pi * t_(d) / d) ** 2 * env_exp(d, .25); return norm(x) * v
def birds(d, v=1.0):
    out = np.zeros((int(d * SR), 2)); tt = .3
    while tt < d - 1:
        n = R.integers(2, 5); f0 = 2600 + R.random() * 1800; pan = R.random() * 1.6 - .8
        for j in range(n):
            c = t_(.09); f = f0 * (1 + .25 * np.sin(np.pi * c / .09)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * c / .09)
            s = int((tt + j * .13) * SR); out[s:s + len(x), 0] += x * .15 * (1 - pan) / 2; out[s:s + len(x), 1] += x * .15 * (1 + pan) / 2
        tt += .6 + R.random() * 1.4
    return out * v
def broom(d, v=1.0):
    out = np.zeros(int(d * SR)); tt = .2
    while tt < d - .5:
        x = bp(noise(.32), 1800, 6500) * np.sin(np.pi * t_(.32) / .32) ** 2; s = int(tt * SR); out[s:s + len(x)] += x; tt += .62 + R.random() * .1
    return np.stack([out * .7, out]) .T * v

def stereo(x, pan=0.0):
    return np.stack([x * np.cos((pan + 1) * np.pi / 4) * 1.414, x * np.sin((pan + 1) * np.pi / 4) * 1.414], 1)

mus, amb, fx = bus(), bus(), bus()
evs = lambda typ: [e for e in EV if e['type'] == typ]
one = lambda typ: evs(typ)[0]['t']

# —— ambience ——
def seg(buf, st, a, b, gain, fade=.6):
    n = int((b - a) * SR)
    if n <= 0: return
    x = st[:n].copy(); f = min(int(fade * SR), n // 2); e = np.ones(n); e[:f] = np.linspace(0, 1, f); e[-f:] = np.linspace(1, 0, f)
    place(buf, x * e[:, None], a, gain)
cb = chirp_bed(DUR + 1)
cut1 = one('crickets_stop')
place(amb, cb[:int(cut1 * SR)] * np.minimum(1, np.arange(int(cut1 * SR)) / (.3 * SR))[:, None], 0, db(-6))   # cut dead, no fade: they stop
seg(amb, cb, SH[3]['a'], SH[4]['b'], db(-12))                      # dusk: fewer, further
seg(amb, cb[int(30 * SR):], SH[5]['a'], SH[5]['b'], db(-8))
seg(amb, cb[int(40 * SR):], SH[7]['a'], SH[8]['b'], db(-13))
bl = one('crickets_blip'); place(amb, cb[int(10 * SR):int(10.6 * SR)], bl, db(-9))
seg(amb, wind(DUR, bamboo=True), SH[3]['a'], VO['D02']['t'] + VO['D02']['d'] * .55, db(-4), fade=.25)   # stops before "jangan dijawab"
seg(amb, wind(DUR), 0, SH[2]['b'], db(-10)); seg(amb, wind(DUR), SH[5]['a'], SH[11]['a'] + .2, db(-11), fade=.1)
for n in (1, 6, 7, 8, 9, 10, 11): seg(amb, flame(SH[n]['b'] - SH[n]['a'] + 1), SH[n]['a'], SH[n]['b'], db(-17 if n != 6 else -12), fade=.05)
seg(amb, birds(SH[12]['b'] - SH[12]['a'] + 2), SH[12]['a'], SH[13]['a'] + 2.0, db(-8), fade=.3)
seg(amb, broom(SH[12]['b'] - SH[12]['a'] + 3), SH[12]['a'] + .3, SH[13]['a'] + 2.5, db(-15))
seg(amb, wind(DUR) * .7, SH[12]['a'], SH[13]['b'], db(-13))

# —— score ——
# shot 1: a low drone under the call
place(mus, stereo(drone(SH[1]['b'] + .5, 55, v=.5)), 0, db(-6))
# title: gong ageng + three slow kentongan knocks
place(mus, stereo(gong(52, 8, 1.0)), one('gong'), db(-2))
for i, e in enumerate(k for k in evs('kentongan') if k['t'] < SH[3]['a']):
    place(fx, reverb(kentongan(), wet=.35, dur=1.6), e['t'], db(-4), pan=-.2)
# shots 3–4: a slow gender phrase in pelog, one bar out of tune
phrase = [3, 2, 0, 1, 2, -1, 0, None, 3, 4, 2, 1, 0, None, -2, 0]
tt = SH[3]['a'] + .3; i = 0
while tt < SH[4]['b'] - 1.5:
    d_ = phrase[i % len(phrase)]
    if d_ is not None:
        sumb = -70 if i % 9 == 6 else 0
        place(mus, reverb(metal(pel(d_ + 7), 3.0, .8, sumbang=sumb), wet=.3, dur=2.0), tt, db(-13), pan=.15 * np.sin(i))
        if i % 4 == 0: place(mus, stereo(metal(pel(d_), 4.0, .5)), tt, db(-17))
    tt += 1.25; i += 1
place(mus, stereo(gong(104, 4, .7)), SH[4]['a'] + .2, db(-12))   # kempul at the turn to Pak Darmo
# shot 5: drone; each lamp that goes out, a puff and one lower saron note
place(mus, stereo(drone(SH[5]['b'] - SH[5]['a'] + 2, 49, v=.6)), SH[5]['a'], db(-8))
for i, e in enumerate(evs('lamp_out')):
    place(fx, stereo(puff()), e['t'], db(-14), pan=.3 - i * .15)
    place(mus, reverb(metal(pel(4 - i), 3.5, .8), wet=.35, dur=2.4), e['t'] + .05, db(-12))
# shot 6: silence, then the shadow: a scraped metal cluster and a thud
sr = one('shadow_reveal')
place(fx, stereo(bowed(2.6, [1830, 1907, 2711], .9, att=.03)), sr, db(-14))
place(fx, stereo(thump(1, 46)), sr, db(-4))
place(mus, stereo(bowed(2.4, [110, 116.5], .7, att=.05)), sr, db(-14))
# shot 7: tension rises; a low gong after "di bawah beringin"
place(mus, stereo(drone(SH[7]['b'] - SH[7]['a'] + 2, 46, v=.6, beat=.9)), SH[7]['a'], db(-8))
g7 = [e for e in evs('gong') if SH[7]['a'] < e['t'] < SH[8]['a'] + 1][0]['t']
place(mus, stereo(gong(41, 7, 1)), g7, db(-1))
# shot 8: heartbeat, steps, the flame sputtering at each dropout
for k in range(6): place(fx, stereo(heartbeat()), SH[8]['a'] + .2 + k * .82, db(-8))
for e in evs('step'): place(fx, stereo(lp(step(.8), 1500)), e['t'], db(-16), pan=-.1)
for e in evs('flicker'):
    place(fx, stereo(puff(.6)), e['t'], db(-15)); place(fx, stereo(bowed(.35, [2200, 2331], .6, att=.01)), e['t'], db(-20))
# shot 9: two seconds of nothing, a low gong
g9 = [e for e in evs('gong') if e.get('low')][0]['t']; place(mus, stereo(gong(36, 7, 1)), g9, db(-3))
# shot 10: the swell before the call, held quietly under it
sw = one('swell')
place(mus, stereo(bowed(SH[10]['b'] - sw, [174, 184.6, 261, 369.9], .8, att=3.0)), sw, db(-15))
# shot 11: everything drops; after the other voice answers, a sub boom; under N08 a low drone
place(fx, stereo(thump(1, 38)) * 1.0, one('boom'), db(-2)); place(fx, stereo(lp(brown(2.5), 120)), one('boom'), db(-8))
place(mus, stereo(drone(SH[11]['b'] - VO['N08']['t'] + 1, 41, v=.6, beat=1.3)), VO['N08']['t'] - .3, db(-9))
place(fx, stereo(puff(1)), one('lamp_die'), db(-9))
# shot 12: morning — a calm, consonant phrase (no sumbang), as if nothing happened
tt = SH[12]['a'] + .4
for j, d_ in enumerate([0, 2, 3, 2, 0, 1]):
    place(mus, reverb(metal(pel(d_ + 7), 2.6, .7), wet=.25, dur=1.6), tt, db(-15), pan=.2); tt += .8
# shot 13: the drone comes back, a last kentongan
place(mus, stereo(drone(SH[13]['b'] - SH[13]['a'] + 1, 52, v=.55)), SH[13]['a'], db(-9))
lastk = [e for e in evs('kentongan') if e['t'] > SH[13]['a']][0]['t']
place(fx, reverb(kentongan(.8), wet=.5, dur=2.4), lastk, db(-7), pan=.2)
# far kentongan as shot 5 opens
for e in evs('kentongan'):
    if e.get('far'): place(fx, reverb(lp(kentongan(), 1800), wet=.6, dur=2.0), e['t'], db(-16), pan=.5)

# —— balance and master ——
def arms(x):   # RMS over the parts that sound (ignores silence)
    m = np.abs(x).max(1); on = m > np.abs(x).max() * .02; return rms(x[on]) if on.any() else 1e-9
vox *= db(-18) / arms(vox)
mus *= db(-29) / arms(mus); amb *= db(-34) / arms(amb); fx *= db(-5) / (np.abs(fx).max() + 1e-9)
for c in range(2): vox[:, c] = limit(vox[:, c], db(-2))
mus *= duck[:, None]; amb *= (1 - (1 - duck) * .5)[:, None]
mix = vox + mus + amb + fx
# hard silences the script asks for: the gap before S03 and the black after the lamp dies
def hush(a, b, keep=vox):
    s, e = int(a * SR), int(b * SR); global mix
    mix[s:e] = keep[s:e]
hush(SH[11]['a'] + .05, VO['S03']['t'] - .05)
hush(SH[0]['a'] + .25, SH[0]['b'])
fade = np.ones(N); f0 = int((TL['dur'] - .9) * SR); fade[f0:] = np.linspace(1, 0, N - f0); mix *= fade[:, None]
for c in range(2): mix[:, c] = limit(mix[:, c], .95)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR, subtype='FLOAT')
for name, b_ in [('voice', vox), ('music', mus), ('ambience', amb), ('fx', fx), ('mix', mix)]:
    print(f'{name:9s} rms {20 * np.log10(rms(b_) + 1e-12):6.1f} dBFS  peak {20 * np.log10(np.abs(b_).max() + 1e-12):6.1f}')
