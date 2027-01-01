"""Musik asli 25 dtk: piano listrik + bas + sapuan drum, 76 BPM. Sebelum jarum turun terdengar tipis
seperti dari radio tua (scene 1-2), setelah jarum turun jadi penuh. Plus desis piringan dan bunyi kamera."""
import os, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
D = os.path.dirname(os.path.abspath(__file__)); SR = 48000; DUR = 25.0; N = int(SR * DUR); R = np.random.default_rng(3)
JARUM, KILAT = 12.63, 18.0; B = 60 / 76
def put(b, x, t, g=1.0, pan=0.0):
    i = int(t * SR); x = x[:max(0, N - i)]; b[i:i + len(x), 0] += x * g * min(1, 1 - pan); b[i:i + len(x), 1] += x * g * min(1, 1 + pan)
def filt(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, "high", fs=SR, output="sos"), x, axis=0)
    if hi: x = sosfilt(butter(o, hi, "low", fs=SR, output="sos"), x, axis=0)
    return x
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def rhodes(m, d, v=.6):
    t = np.arange(int(SR * (d + .5))) / SR; f = hz(m); wow = .0012 * np.sin(2 * np.pi * .8 * t) / .8 * f
    x = np.sin(2 * np.pi * (f * t + wow) + (1.1 * v) * np.exp(-t * 3.2) * np.sin(2 * np.pi * f * t) + .25 * v * np.exp(-t * 14) * np.sin(2 * np.pi * 14 * f * t))
    return x * np.exp(-t * (1.1 + m / 90)) * np.minimum(1, t / .006) * np.clip((d + .5 - t) / .5, 0, 1) * v
def bas(m, d):
    t = np.arange(int(SR * d)) / SR; f = hz(m); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 1.5) * np.minimum(1, t / .01) * np.clip((d - t) / .06, 0, 1)
def kick():
    t = np.arange(int(SR * .3)) / SR; return np.sin(2 * np.pi * (48 * t + 3.2 * (1 - np.exp(-t * 28)))) * np.exp(-t * 13)
def sapu(d, hp): t = np.arange(int(SR * d)) / SR; return filt(R.normal(0, 1, len(t)), hp, 9000) * np.exp(-t * 5 / d) * np.minimum(1, t / .004)
# Fmaj9 Em7 Dm9 G13 ; lalu Fmaj9 Em7 Am9, penutup Cmaj9
AK = [(41, [57, 60, 64, 67]), (40, [55, 59, 62, 66 - 2]), (38, [53, 57, 60, 64]), (43, [53, 57, 59, 64]),
      (41, [57, 60, 64, 67]), (40, [55, 59, 62, 67]), (45, [55, 60, 64, 71]), (36, [55, 59, 62, 64])]
MEL = {0: [(2, 76), (3, 79)], 1: [(1.5, 74), (3, 71)], 2: [(1, 72), (2.5, 76), (3.5, 77)], 3: [(1.5, 76), (3, 74)],
       4: [(0, 79), (1.5, 76), (2.5, 72), (3.5, 74)], 5: [(0, 76), (1.5, 74), (3, 79)], 6: [(0, 83), (1.5, 79), (2.5, 76), (3, 72)], 7: [(0, 79), (1, 76), (2, 72)]}
keys = np.zeros((N, 2)); ritme = np.zeros((N, 2))
for b in range(8):
    t0 = b * 4 * B; akar, ak = AK[b]; akhir = b == 7
    for k, m in enumerate(ak):
        put(keys, rhodes(m, 4 * B if akhir else 2.4 * B, .55), t0 + k * .022, .17, (k - 1.5) * .22)
        if not akhir: put(keys, rhodes(m, 1.3 * B, .4), t0 + 2.5 * B + k * .012, .11, (k - 1.5) * .22)
    for p, m in MEL[b]: put(keys, rhodes(m, 1.6 * B, .7), t0 + p * B + R.normal(0, .006), .15, .12)
    put(ritme, bas(akar, (3.8 if akhir else 1.4) * B), t0, .30)
    if not akhir:
        put(ritme, bas(akar + 7 if b % 2 else akar, 1.2 * B), t0 + 2.5 * B, .22)
        for p in (0, 2.5): put(ritme, kick(), t0 + p * B, .42)
        for p in (1, 3): put(ritme, sapu(.24, 1400), t0 + p * B, .075)
        for p in range(8): put(ritme, sapu(.07, 6000), t0 + (p * .5 + (.06 if p % 2 else 0)) * B, .035 if p % 2 else .022, .3)
t = np.arange(N) / SR; full = keys + ritme; radio = filt(keys + .5 * ritme, 320, 2600) * 1.25
s = np.clip((t - JARUM) / .25, 0, 1)[:, None]; mus = radio * (1 - s) + full * s
ir = R.normal(0, 1, (int(SR * 1.5), 2)) * np.exp(-np.arange(int(SR * 1.5)) / SR * 4.2)[:, None]; ir = filt(ir, 300, 4500); ir /= np.sqrt((ir ** 2).sum(0))
mus = mus + .16 * np.column_stack([fftconvolve(mus[:, c], ir[:, c])[:N] for c in (0, 1)])
redam = 1 - .75 * np.exp(-((t - JARUM + .18) / .22) ** 2); mus *= redam[:, None]
sfx = np.zeros((N, 2))
for x in np.sort(R.uniform(JARUM, DUR, 190)):  # letupan piringan
    n = int(SR * R.uniform(.0008, .003)); put(sfx, R.normal(0, 1, n) * np.hanning(n), x, R.exponential(.03), R.uniform(-.4, .4))
sfx += (filt(R.normal(0, 1, (N, 2)), 900, 7000) * .0035) * np.clip((t - JARUM) / .2, 0, 1)[:, None]
n = int(SR * .16); tt = np.arange(n) / SR; put(sfx, filt(R.normal(0, 1, n), 150, 2200) * np.exp(-tt * 38) + .6 * np.sin(2 * np.pi * 75 * tt) * np.exp(-tt * 30), JARUM - .12, .20)  # jarum turun
def klik(f): n = int(SR * .05); q = np.arange(n) / SR; return filt(R.normal(0, 1, n), f, 9000) * np.exp(-q * 110)
put(sfx, klik(900), KILAT - .01, .42); put(sfx, klik(1700), KILAT + .07, .34)
for c in (7.6, 15.2):  # desir pindah adegan
    n = int(SR * .9); q = np.linspace(-1, 1, n); put(sfx, filt(R.normal(0, 1, n), 500, 3200) * np.exp(-(q * 2.3) ** 2), c - .45, .045)
y = mus + sfx; y *= (np.clip(t / .6, 0, 1) * np.clip((DUR - .05 - t) / 1.3, 0, 1))[:, None]
y = np.tanh(y * 1.15 / np.abs(y).max() * 1.1); y *= .84 / np.abs(y).max()
os.makedirs(f"{D}/kerja", exist_ok=True); wavfile.write(f"{D}/kerja/musik.wav", SR, (y * 32767).astype(np.int16))
