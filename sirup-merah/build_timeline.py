# One timeline drives picture, subtitles and mix: shots, VO line start times (from voices/dur.json) and sound events.
# Usage: python3 build_timeline.py   →  timeline.json
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, 'voices', 'dur.json')))
D['L01b'] = D['L01']

TEXT = {
  'N01': 'Setiap sore, selesai main bola… selalu dia. Selalu segelas. Selalu untukku.',
  'L01': 'Diminum, Mas… biar seger.',
  'N02': 'Lama-lama… aku menunggu sore, lebih dari menunggu pertandingan.',
  'R01': 'Dim, kamu ngobrol sama siapa sih tiap sore?',
  'D01': 'Laras. Yang rumahnya di pinggir lapangan.',
  'R02': 'Rumah itu yang tinggal Mbah Sum, Dim. Dari zaman bapakku kecil.',
  'N03': 'Rumahnya rapi. Tidak ada satu pun foto. Semua cermin ditutup kain… seperti rumah yang tidak mau dilihat.',
  'N04': 'Di dapurnya, puluhan botol sirup. Semuanya pakai nama laki-laki. Yang paling depan… namaku.',
  'L02': 'Minum dulu, Mas. Kamu pucat.',
  'L01b': 'Diminum, Mas… biar seger.',
  'R03': 'Makasih, Mbak.',
}
FILE = {'L01b': 'L01'}
WHO = {'L01': 'Laras', 'L01b': 'Laras', 'L02': 'Laras', 'R01': 'Riko', 'R02': 'Riko', 'R03': 'Riko', 'D01': 'Dimas'}
KIND = {k: ('vo' if k.startswith('N') else 'dlg') for k in TEXT}

# per shot: ('line', id, lead) places a line `lead` s after the previous mark (time moves past it);
# ('start', id, lead) starts a line but keeps time at its start (it runs on into the next shots); ('hold', s) adds time
PLAN = [
  (1,  [('start', 'N01', 1.2), ('hold', 2.8)]),
  (2,  [('hold', D['N01'] - 2.8 + .5)]),
  (3,  [('line', 'L01', .3), ('hold', .4)]),
  (4,  [('hold', 2.6)]),
  (5,  [('start', 'N02', .3), ('hold', 1.5)]),
  (6,  [('hold', 1.3)]),
  (7,  [('hold', 1.5)]),
  (8,  [('hold', D['N02'] + .3 - 4.3 + .6)]),
  (9,  [('line', 'R01', .4), ('line', 'D01', .3), ('hold', .2)]),
  (10, [('line', 'R02', .3), ('hold', .3)]),
  (11, [('hold', 1.8)]),
  (12, [('start', 'N03', .8), ('hold', 3.0)]),
  (13, [('hold', 2.4)]),
  (14, [('hold', D['N03'] + .8 - 5.4 + .5)]),
  (15, [('hold', 1.8)]),
  (16, [('start', 'N04', .4), ('hold', 4.4)]),
  (17, [('hold', D['N04'] + .4 - 4.4 + .6)]),
  (18, [('hold', 2.4)]),
  (19, [('hold', 2.2)]),
  (20, [('line', 'L02', .5), ('hold', .5)]),
  (0,  [('hold', 1.2)]),
  (21, [('hold', 3.2)]),
  (22, [('hold', 2.4)]),
  (23, [('hold', 2.0)]),
  (24, [('hold', 2.8)]),
  (25, [('hold', 2.8)]),
  (26, [('line', 'L01b', .3), ('hold', .2)]),
  (27, [('line', 'R03', .2), ('hold', .5)]),
  (28, [('hold', 1.8)]),
  (99, [('hold', 2.8)]),
]

t, shots, vo = 0.0, [], []
def put(k, tt): vo.append({'id': k, 'file': FILE.get(k, k), 't': round(tt, 3), 'd': D[k], 'kind': KIND[k], 'text': TEXT[k], **({'who': WHO[k]} if k in WHO else {})})
for n, steps in PLAN:
    a = t
    for st in steps:
        if st[0] == 'line': t += st[2]; put(st[1], t); t += D[st[1]]
        elif st[0] == 'start': t += st[2]; put(st[1], t)
        else: t += st[1]
    shots.append({'n': n, 'a': round(a, 3), 'b': round(t, 3)})
DUR = round(t, 3)
S = {s['n']: s for s in shots}
L = {v['id']: v for v in vo}

ev = []
def E(tt, typ, **kw): ev.append({'t': round(tt, 3), 'type': typ, **kw})
E(S[1]['a'] + .6, 'whistle'); E(S[22]['a'] + .3, 'whistle', k=.6); E(S[25]['a'] + .3, 'whistle')
E(S[2]['a'] + .3, 'door'); E(S[25]['a'] + .2, 'door')
for n, dt in [(3, .1), (5, .2), (6, .15), (26, .1), (27, .4), (28, .25)]: E(S[n]['a'] + dt, 'clink')
E(S[0]['a'] + .45, 'clink', k=1.3)                                     # in the dark: one clink
E(S[4]['a'] + .05, 'title')
E(S[11]['a'] + .1, 'crickets_stop')
E(S[18]['a'] + .9, 'cloth')                                             # the cloth comes off
E(S[19]['a'], 'sting')
E(S[24]['a'] + .2, 'spoon')
json.dump({'dur': DUR, 'shots': shots, 'vo': vo, 'ev': sorted(ev, key=lambda e: e['t'])}, open(os.path.join(HERE, 'timeline.json'), 'w'), indent=1, ensure_ascii=False)
print('DUR', DUR); [print(x) for x in shots]
