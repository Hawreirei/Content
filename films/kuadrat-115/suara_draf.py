"""Suara draf (efek kertas + musik ringan C mayor 112 bpm), seluruhnya sintesis numpy. Pemakaian: python3 suara_draf.py <folder keluaran render_draf>
Kalau ada suara asli (argumen kedua: full.wav 48 kHz), musik diturunkan di bawahnya."""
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
for e in D['ev']:
    t, k, p = e['t'], e['type'], e.get('pan', 0) * .7
    if k == 'slap': put(fx, t, slap(1.3), .5, p)
    elif k == 'slapS': put(fx, t, slap(.6), .3, p)
    elif k == 'tick': put(fx, t, slap(.3), .16, p)
    elif k == 'note': put(fx, t, mar(e['m'], .6), .3, p)
    elif k in ('pop', 'hop'): put(fx, t, pop(), .2 if k == 'pop' else .12, p)
    elif k == 'swish': put(fx, t, swish(max(.15, e['d'])), .13, p)
    elif k == 'stamp': put(fx, t, stamp(), .75); put(fx, t, slap(1.4), .5)
    elif k == 'chime': [put(fx, t + i * .07, bell(m), .11, .2) for i, m in enumerate((84, 88, 91, 96) if e.get('m') else (84, 91))]
B = 60 / 112; MEL = [72, 76, 79, 76, 77, 74, 71, 74]; quiet = [(T['res'] - .7, T['res'] + .05), (T['wrong'] - .5, T['fix']), (T['bRes'] - .8, T['bRes'] + .05)]   # hening sesaat sebelum tiap jawaban
j = 0
while j * B / 2 < DUR - 1.4:
    t = .2 + j * B / 2
    if not any(a < t < b for a, b in quiet):
        if j % 2 == 0: put(mu, t, noise(.05, 4000, 12000) * np.exp(-tt(.05) / .012), .05, .25)
        if j % 4 == 0: put(mu, t, pizz([36, 43, 41, 43][(j // 8) % 4] + 12), .2, -.15)
        if j % 2 == 0 and not (T['toTrap'] < t < T['toBig']): put(mu, t, mar(MEL[(j // 2) % 8] + (12 if T['toBig'] < t < T['toWhy'] else -12 if T['toWhy'] < t < T['toBonus'] else 0)), .13, .12)
    j += 1
for m in (48, 64, 67, 72, 84): put(mu, DUR - 1.25, bell(m, 2) if m > 60 else pizz(m), .1)
v = np.zeros(len(mu))
if len(sys.argv) > 2:
    w = wave.open(sys.argv[2]); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float).reshape(-1, w.getnchannels()).mean(1) / 32768; assert w.getframerate() == SR; i = int(.3 * SR); v[i:i + len(x)] = x[:len(v) - i]
    env = np.convolve(np.abs(v), np.ones(4800) / 4800, 'same'); mu *= (1 - .55 * np.clip(env / .05, 0, 1))[:, None]
mix = (mu + fx * .8)[:N] * (.55 if v.any() else 1) + v[:N, None] / max(1e-9, np.abs(v).max()) * .85 * bool(v.any())
mix *= np.clip((DUR - np.arange(N) / SR) / .5, 0, 1)[:, None]; mix = np.tanh(mix * 1.6); mix *= .7 / np.abs(mix).max()
with wave.open(os.path.join(out, 'suara.wav'), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('suara', round(N / SR, 2), 'detik')
