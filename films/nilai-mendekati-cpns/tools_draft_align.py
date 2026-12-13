# Draft timing (before the creator's recording): ~2.3 words/s, sentence pauses, 0.5 s between lines -> vo/el/align.json
import json, re
L = [l.strip() for l in open('vo/el/lines.txt') if l.strip()]
t = 0.15; out = []
PAUSE = {16: 0.8}   # extra hold before a line (1-based): the TANTANGAN numbers are read, not spoken
for i, s in enumerate(L):
    t += PAUSE.get(i + 1, 0)
    parts = [p for p in re.split(r'(?<=[.?!:])\s+', s) if p]
    segs = []
    for p in parts:
        d = len(p) / 16.8 + 0.1   # measured pace of the creator's voice (film 1)
        segs.append([round(t, 2), round(t + d, 2)]); t += d + 0.25
    t -= 0.25
    out.append({'id': 'v%02d' % (i + 1), 'a': segs[0][0], 'b': segs[-1][1], 'segs': segs})
    t += 0.45
json.dump(out, open('vo/el/align.json', 'w'), indent=0)
print(round(t, 2)); [print(o['id'], o['a'], o['b'], len(o['segs'])) for o in out]
