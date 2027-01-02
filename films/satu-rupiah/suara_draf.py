"""Suara draf cerita "1 juta atau Rp1": efek kertas dan musik per adegan, seluruhnya sintesis numpy (musik konser buatan sendiri, bukan lagu siapa pun).
Pemakaian: python3 suara_draf.py <folder keluaran render_draf> [suara.wav 48 kHz]"""
import json, sys, wave, os
import numpy as np
SR = 48000; out = sys.argv[1]; D = json.load(open(os.path.join(out, 'events.json'))); T = D['T']; DUR = D['dur']; N = int(DUR * SR); rng = np.random.default_rng(7)
fx = np.zeros((N + SR * 4, 2)); mu = np.zeros((N + SR * 4, 2))
def put(b, t, s, g=1., pan=0.):
    i = int(max(0, t) * SR); s = s[:max(0, len(b) - i)]; b[i:i + len(s), 0] += s * g * (1 - max(0, pan)); b[i:i + len(s), 1] += s * g * (1 + min(0, pan))
tt = lambda d: np.arange(int(d * SR)) / SR
def noise(d, lo, hi): n = int(d * SR); X = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); X *= np.exp(-(np.log((f + 1) / np.sqrt(lo * hi)) / np.log(hi / lo) * 1.6) ** 2); y = np.fft.irfft(X, n); return y / np.abs(y).max()
def slap(sz): t = tt(.35); return noise(.35, 500, 5000) * np.exp(-t / (.03 * sz)) * .8 + np.sin(2 * np.pi * 95 * t) * np.exp(-t / (.06 * sz)) * .7 * sz
def pop(): t = tt(.09); return np.sin(2 * np.pi * (420 * t + 2600 * t * t)) * np.exp(-t / .02)
def swish(d): t = tt(d); return noise(d, 700, 5000) * np.sin(np.pi * t / d) ** 2
def bell(m, d=1.6): t = tt(d); f = 440 * 2 ** ((m - 69) / 12); return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / q) for r, a, q in ((1, 1, .5), (2.76, .5, .22), (5.4, .25, .1)))
def mar(m, d=.5): t = tt(d); f = 440 * 2 ** ((m - 69) / 12); return np.minimum(1, t / .002) * (np.sin(2 * np.pi * f * t) * np.exp(-t / .16) + .35 * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t / .035))
def pizz(m): t = tt(.6); f = 440 * 2 ** ((m - 69) / 12); return np.minimum(1, t / .003) * sum(np.sin(2 * np.pi * f * k * t) / k ** 1.3 * np.exp(-t * (5 + 3 * k)) for k in range(1, 7))
def stamp(): t = tt(.5); return np.sin(2 * np.pi * (58 * t + 3 * (1 - np.exp(-t * 30)))) * np.exp(-t / .1) * 1.1

hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def coin(): t = tt(.35); return (np.sin(2 * np.pi * 2637 * t) + .6 * np.sin(2 * np.pi * 3951 * t)) * np.exp(-t / .07) * .6
def wrong(): t = tt(.55); f = np.where(t < .22, hz(58), hz(53)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-((t % .22) if False else t) / .3) * np.minimum(1, t / .01)
def boom(): t = tt(2.2); return np.sin(2 * np.pi * (42 * t + 4 * (1 - np.exp(-t * 18)))) * np.exp(-t / .6) * 1.2
def heart(): t = tt(.3); return np.sin(2 * np.pi * (48 * t + 1.2 * (1 - np.exp(-t * 40)))) * np.exp(-t / .07)
def kick(): t = tt(.3); return np.sin(2 * np.pi * (50 * t + 5 * (1 - np.exp(-t * 35)))) * np.exp(-t / .09)
def pad(ms, d): t = tt(d); return sum(np.sin(2 * np.pi * hz(m) * t + .3 * np.sin(2 * np.pi * 4.5 * t)) + .4 * np.sin(2 * np.pi * hz(m) * 1.004 * t) for m in ms) / len(ms) * np.minimum(1, t / .5) * np.minimum(1, (d - t) / .5)
def saw(m, d): t = tt(d); return sum(np.sin(2 * np.pi * hz(m) * k * t) / k for k in range(1, 7)) * np.minimum(1, t / .005) * np.exp(-t / (d * .6))
for e in D['ev']:
    t, k, p = e['t'], e['type'], e.get('pan', 0) * .7
    if k == 'slap': put(fx, t, slap(1.3), .5, p)
    elif k == 'slapS': put(fx, t, slap(.6), .3, p)
    elif k == 'page': put(fx, t, swish(.22), .2); put(fx, t + .05, slap(.4), .2)
    elif k == 'coin': put(fx, t, coin(), .22, p)
    elif k == 'note': put(fx, t, mar(e['m'], .6), .28, p)
    elif k in ('pop', 'hop'): put(fx, t, pop(), .2 if k == 'pop' else .1, p)
    elif k == 'swish': put(fx, t, swish(max(.15, e['d'])), .13, p)
    elif k == 'stamp': put(fx, t, stamp(), .7); put(fx, t, slap(1.4), .5)
    elif k == 'wrong': put(fx, t, wrong(), .22)
    elif k == 'boom': put(fx, t, boom(), .9); put(fx, t, slap(1.6), .6)
    elif k == 'spark': [put(fx, t + i * .06, bell(m, .8), .08, .3) for i, m in enumerate((91, 96, 100))]
    elif k == 'chime': [put(fx, t + i * .07, bell(m), .11, .2) for i, m in enumerate((84, 88, 91, 96) if e.get('m') else (84, 91))]
def tema(a, b, bpm, mel, bas, g=1., up=0):   # marimba tune over a plucked bass
    B = 60 / bpm; j = 0
    while a + j * B < b - .15:
        t = a + j * B; put(mu, t, mar(mel[j % len(mel)] + up), .13 * g, .12)
        if j % 2 == 0: put(mu, t, pizz(bas[(j // 2) % len(bas)] + 12), .2 * g, -.15)
        put(mu, t + B / 2, noise(.05, 4000, 12000) * np.exp(-tt(.05) / .012), .035 * g, .25); j += 1
CER = [72, 76, 79, 76, 77, 74, 71, 74]; BAS = [36, 43, 41, 43]
tema(.2, T['toHome'], 96, CER, BAS); tema(T['toHome'] + .3, T['toShop'], 84, [67, 72, 76, 72, 69, 72, 77, 72], BAS, .85)
tema(T['toShop'] + .3, T['no1'] - .2, 84, [64, 67, 72, 67], [36, 41], .8); tema(T['d7'] + .4, T['no2'] - .2, 84, [64, 67, 72, 67], [36, 41], .8); tema(T['d10'] + .4, T['yes'] - .7, 84, [64, 67, 72, 67], [36, 41], .8)
tema(T['batal'] + .3, T['toHome2'] - .1, 90, [72, 76, 79, 76], [36, 41], .8)
tema(T['toHome2'] + .3, T['senyum'] - .1, 90, CER, BAS, .9)
r, w = T['toRace'], T['win']                      # suspense: low pad, a heartbeat that quickens, then one held breath
put(mu, r + .2, pad([45, 52, 57], T['pass'] - r - .2), .14); put(mu, T['pass'] + 1.2, pad([45, 51, 57, 60], w - 1.1 - T['pass'] - 1.2), .15)
t = r + .5
while t < w - 1.2:
    if not T['pass'] - .3 < t < T['pass'] + 1.1: put(mu, t, heart(), .5); put(mu, t + .2, heart(), .32)
    t += 1.15 - .55 * (t - r) / (w - r)
for i, m in enumerate((60, 64, 67, 72)): put(mu, T['pass'] + i * .1, bell(m + 12), .14)
put(mu, w, pad([48, 55, 60, 64, 67, 72], T['toTrick'] - w), .3); [put(mu, w + i * .13, bell(m, 2), .13, .2) for i, m in enumerate((72, 76, 79, 84, 88, 91, 96))]
tema(T['toTrick'] + .4, T['toSadar'] - .1, 96, [72, 79, 76, 84, 74, 81, 77, 83], BAS, .85)
put(mu, T['toSadar'] + .2, pad([57, 60, 64], T['toKonser'] - T['toSadar'] - .5), .08)
k0, k1, B, j = T['toKonser'] + .3, T['toSepi'] + .15, 60 / 128, 0; CH = [(57, 60, 64), (53, 57, 60), (48, 55, 64), (55, 59, 62)]      # the show: an original four-on-the-floor loop, cut dead when we cut to Budi
crowd = noise(k1 - k0 + .1, 500, 3500); put(mu, k0, crowd * np.minimum(1, np.arange(len(crowd)) / SR / .5), .09)
while k0 + j * B < k1 - .1:
    t = k0 + j * B; c = CH[(j // 4) % 4]; put(mu, t, kick(), .5); put(mu, t + B / 2, noise(.06, 5000, 14000) * np.exp(-tt(.06) / .02), .1)
    if j % 2: put(mu, t, noise(.16, 1200, 7000) * np.exp(-tt(.16) / .05), .22)
    for h in (0, .5): put(mu, t + h * B, saw(c[0] - 12, B * .45), .09)
    put(mu, t + B / 2, sum(saw(m + 12, B * .4) for m in c), .035); put(mu, t, saw(c[[2, 1, 2, 0][j % 4]] + 24, B * .5), .045, .2); j += 1
for i, m in enumerate((69, 67, 64, 60)): put(mu, T['toSepi'] + .95 + i * .72, bell(m, 2), .13)
tema(T['toFollow'] + .4, DUR - 1.4, 96, CER, BAS)
for m in (48, 64, 67, 72, 84): put(mu, DUR - 1.25, bell(m, 2) if m > 60 else pizz(m), .1)
v = np.zeros(len(mu))
if len(sys.argv) > 2:
    w = wave.open(sys.argv[2]); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float).reshape(-1, w.getnchannels()).mean(1) / 32768; assert w.getframerate() == SR; i = int(.3 * SR); v[i:i + len(x)] = x[:len(v) - i]
    env = np.convolve(np.abs(v), np.ones(4800) / 4800, 'same'); mu *= (1 - .55 * np.clip(env / .05, 0, 1))[:, None]
if v.any():   # with the real voice: no saturation, music about 18 dB under the words, voice peak at .5 (mastering sets the final level)
    v *= .5 / np.abs(v).max(); on = env[:N] > .02; R = lambda q: np.sqrt((q ** 2).mean()); g = R(v[:N][on]) * 10 ** (-18 / 20) / R(mu[:N][on].mean(1)); mix = mu[:N] * g + fx[:N] * .16 + v[:N, None]; print('musik di bawah suara', round(20 * np.log10(R(v[:N][on]) / R((mu[:N] * g + fx[:N] * .16)[on].mean(1))), 1), 'dB; konser', round(20 * np.log10(R(mu[int(T['kpop'] * SR):int(T['toSepi'] * SR)].mean(1) * g) / R(v[:N][on])), 1), 'dB; puncak', round(np.abs(mix).max(), 2))
else: mix = np.tanh((mu + fx * .8)[:N] * 1.6)
mix *= np.clip((DUR - np.arange(N) / SR) / .5, 0, 1)[:, None]; mix *= .7 / np.abs(mix).max()
with wave.open(os.path.join(out, 'suara.wav'), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('suara', round(N / SR, 2), 'detik')
