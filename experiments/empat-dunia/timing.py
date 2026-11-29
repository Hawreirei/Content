"""Shared timing for all four worlds (mirrored in timing.js).

Panel: 1080x420, 30 fps, 4 segments of 3.5 s = 14 s = 420 frames.
Character "Oren" walks through world k during segment k.
"""
import math

W, H = 1080, 420
FPS = 30
SEG = 3.5
N = int(4 * SEG * FPS)  # 420
GROUND = 0.80  # feet y (fraction of H) in 2D worlds
CH = 0.24      # character height (fraction of H)


def char_state(t, k):
    """Return dict(present, x, hop, moving, phase, wave) for world k at time t (s).

    x is the normalised horizontal centre (0..1, may be off-screen),
    hop is jump height in character heights.
    """
    u = (t - SEG * k) / SEG
    last = k == 3
    if u < 0 or (u > 1 and not last):
        return dict(present=False, x=-1, hop=0, moving=False, phase=0, wave=0, u=u)
    hop = 0.0
    wave = 0.0
    if u < 0.4:
        x = -0.1 + 0.6 * (u / 0.4)
        moving = True
    elif u < 0.6:
        x = 0.5
        moving = False
        hop = math.sin(math.pi * (u - 0.4) / 0.2) * 0.55
    else:
        if last:
            x = 0.5
            moving = False
            wave = min(1.0, (u - 0.6) / 0.1)
        else:
            x = 0.5 + 0.6 * (u - 0.6) / 0.4
            moving = True
    phase = t * 2 * math.pi * 2.2 if moving else 0.0
    return dict(present=True, x=x, hop=hop, moving=moving, phase=phase, wave=wave, u=u)
