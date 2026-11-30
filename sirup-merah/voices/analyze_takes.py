# Acoustic check of every take: length, speech span, longest gap inside speech, loudness, peak, pitch median.
# Usage: python analyze_takes.py  (reads takes/*.mp3, needs ffmpeg on PATH)
import glob, os, subprocess, numpy as np
SR = 22050
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32)
def f0(x):
    fr, hop, out = 1024, 512, []
    for i in range(0, len(x) - fr, hop):
        w = x[i:i + fr]
        if np.sqrt((w ** 2).mean()) < .02: continue
        ac = np.correlate(w, w, 'full')[fr - 1:]
        lo, hi = SR // 400, SR // 70
        k = lo + np.argmax(ac[lo:hi])
        if ac[k] > .3 * ac[0]: out.append(SR / k)
    return np.median(out) if out else 0
for p in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'takes', '*.mp3'))):
    x = load(p); n = len(x) / SR
    env = np.array([np.sqrt((x[i:i + 441] ** 2).mean()) for i in range(0, len(x) - 441, 441)])
    on = np.where(env > .01)[0]
    a, b = on[0] / 50, on[-1] / 50
    gaps = np.diff(on) / 50; gap = gaps.max() if len(gaps) else 0
    rms = 20 * np.log10(np.sqrt((x[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9)
    print(f'{os.path.basename(p):12s} dur {n:5.2f}  speech {a:4.2f}-{b:5.2f}  maxgap {gap:4.2f}  rms {rms:6.1f}  peak {20*np.log10(abs(x).max()):5.1f}  f0 {f0(x):5.0f}')
