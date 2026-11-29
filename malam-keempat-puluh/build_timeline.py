# One timeline drives picture, subtitles and mix: shots, VO line start times (from voices/dur.json) and sound events.
# Usage: python3 build_timeline.py   →  timeline.json
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, 'voices', 'dur.json')))

TEXT = {
  'S01': 'Le… Bayu…', 'N01': 'Jangan menoleh.',
  'N02': 'Malam keempat puluh setelah Simbah meninggal… Pak Darmo menitipkan dua pesan.',
  'D01': 'Teplok di teras… jangan sampai mati sampai subuh.',
  'D02': 'Dan kalau ada yang manggil pakai suara simbahmu… jangan dijawab.',
  'N03': 'Jam sebelas malam, teplok di rumah-rumah tetangga padam. Satu per satu.',
  'N04': 'Lalu berhenti… tepat di rumah sebelah.',
  'N05': 'Minyakku hampir habis. Jeriken di teras… hilang.',
  'N06': 'Lalu aku melihatnya. Di bawah beringin.',
  'S02': 'Le… Bayu…', 'N07': 'Jangan menoleh… jangan jawab.',
  'S03': 'Dalem, Mbah. Aku di sini.',
  'N08': 'Aku tidak menjawab. Tapi ada yang menjawab… dengan suaraku.',
  'N09': 'Paginya, semua orang bilang aku pulang dengan selamat.',
  'N10': 'Padahal sampai sekarang… aku masih di bawah beringin ini.',
}
KIND = {k: ('voice' if k in ('S01', 'S02') else 'dlg' if k in ('D01', 'D02', 'S03') else 'vo') for k in TEXT}
WHO = {'D01': 'Pak Darmo', 'D02': 'Pak Darmo', 'S03': 'Bayu'}

# per shot: a list of steps — ('line', id, lead) places a line `lead` s after the previous mark; ('hold', s) adds time
PLAN = [
  (1,  [('line', 'S01', 1.6), ('line', 'N01', .25), ('hold', .35)]),
  (2,  [('hold', 2.6)]),
  (3,  [('line', 'N02', .5), ('hold', .5)]),
  (4,  [('line', 'D01', .3), ('line', 'D02', .5), ('hold', .4)]),
  (5,  [('line', 'N03', .6), ('hold', 1.2)]),
  (6,  [('line', 'N04', .8), ('hold', 2.6)]),
  (7,  [('line', 'N05', .4), ('line', 'N06', .3), ('hold', .3)]),
  (8,  [('hold', 4.8)]),
  (9,  [('hold', 3.8)]),
  (10, [('line', 'S02', .5), ('line', 'N07', .3), ('hold', .3)]),
  (11, [('line', 'S03', 1.5), ('line', 'N08', .6), ('hold', .4)]),
  (0,  [('hold', .6)]),   # black: the teplok has gone out
  (12, [('line', 'N09', .6), ('hold', 1.4)]),
  (13, [('line', 'N10', 1.0), ('hold', 1.6)]),
]

t, shots, vo = 0.0, [], []
for n, steps in PLAN:
    a = t
    for st in steps:
        if st[0] == 'line':
            t += st[2]; k = st[1]
            vo.append({'id': k, 't': round(t, 3), 'd': D[k], 'kind': KIND[k], 'text': TEXT[k], **({'who': WHO[k]} if k in WHO else {})})
            t += D[k]
        else:
            t += st[1]
    shots.append({'n': n, 'a': round(a, 3), 'b': round(t, 3)})
DUR = round(t, 3)
S = {s['n']: s for s in shots}
L = {v['id']: v for v in vo}

ev = []
def E(tt, typ, **kw): ev.append({'t': round(tt, 3), 'type': typ, **kw})
s = S[1]; E(s['a'], 'crickets_on'); E(L['S01']['t'] - .55, 'crickets_stop')
s = S[2]; [E(s['a'] + .25 + i * .7, 'kentongan') for i in range(3)]; E(s['a'] + .25, 'gong', g=.7)
s = S[5]; outs = [s['a'] + 1.0 + i * 1.65 for i in range(4)]; [E(x, 'lamp_out', id=i) for i, x in enumerate(outs)]
E(s['a'] + .3, 'kentongan', g=.35, far=1)
s = S[6]; E(s['a'] + .35, 'lamp_out', id=4); E(L['N04']['t'] + L['N04']['d'] + .4, 'shadow_reveal')
s = S[7]; E(L['N06']['t'] + .9, 'rack'); E(L['N06']['t'] + L['N06']['d'] - .1, 'gong', g=.9)
s = S[8]; [E(s['a'] + .4 + i * .55, 'step') for i in range(8)]
for i, x in enumerate([1.1, 2.3, 3.4, 4.3]): E(s['a'] + x, 'flicker', k=i)
s = S[9]; E(s['a'] + .5, 'gong', g=1.0, low=1)
s = S[10]; E(L['S02']['t'] - .2, 'swell')
s = S[11]; E(s['a'], 'drop'); E(L['S03']['t'] + L['S03']['d'] + .1, 'boom'); E(s['b'] - .35, 'lamp_die')
s = S[12]; E(s['a'], 'morning')
s = S[13]; E(s['b'] - 2.3, 'crickets_blip'); E(s['b'] - .55, 'kentongan', g=.6)

json.dump({'dur': DUR, 'shots': shots, 'vo': vo, 'ev': sorted(ev, key=lambda e: e['t'])}, open(os.path.join(HERE, 'timeline.json'), 'w'), indent=1, ensure_ascii=False)
print('DUR', DUR); [print(x) for x in shots]
