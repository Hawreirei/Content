# One timeline drives picture, subtitles and mix: shots, VO line start times (from voices/dur.json) and sound events.
# Usage: python3 build_timeline.py   →  timeline.json
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, 'voices', 'dur.json')))

TEXT = {
  'N01': 'Satu order lagi, bonus harian cair. Itu yang kupikir… jam satu malam itu.',
  'N02': 'Nama di aplikasi: Sari. Fotonya beda… tapi siapa sih yang pakai foto terbaru.',
  'P01': 'Pak… cepet ya.',
  'P02': 'Pak… jangan lewat jalan biasa. Ada yang ngikutin saya dari tadi.',
  'N03': 'Di spion, satu lampu motor. Jaraknya… selalu sama.',
  'N04': 'Aku potong lewat gang. Tiga kali belok. Lampu itu tetap di belakang kami.',
  'A01': 'Pak! Turunin dia! HP yang dia pakai itu punya istri saya… Sari belum pulang dari kemarin!',
  'P03': 'Jalan, Pak. Lampunya sudah hijau.',
  'N05': 'Aku tidak pernah cerita ke siapa pun… ke mana aku mengantarnya malam itu.',
}
KIND = {k: ('vo' if k.startswith('N') else 'dlg') for k in TEXT}
WHO = {'P01': 'Penumpang', 'P02': 'Penumpang', 'P03': 'Penumpang', 'A01': 'Pengendara'}

# per shot: steps — ('line', id, lead) places a line `lead` s after the previous mark (time moves past it);
# ('start', id, lead) starts a line but keeps time at its start (the line runs on into the next shot); ('hold', s) adds time
PLAN = [
  (1,  [('line', 'N01', 1.4), ('hold', .7)]),
  (2,  [('hold', 3.2)]),
  (3,  [('hold', 3.6)]),
  (4,  [('line', 'N02', .4), ('hold', .8)]),
  (5,  [('line', 'P01', .5), ('hold', 1.0)]),
  (6,  [('line', 'P02', .8), ('hold', 1.0)]),
  (7,  [('line', 'N03', .5), ('hold', 1.0)]),
  (8,  [('line', 'N04', .5), ('hold', .8)]),
  (9,  [('hold', 3.0)]),
  (10, [('start', 'A01', 1.4), ('hold', 3.9)]),   # cut to the close-up on "…punya istri saya"
  (11, [('hold', D['A01'] - 3.9 + .8)]),
  (12, [('hold', 3.0)]),
  (13, [('hold', 3.0)]),
  (14, [('line', 'P03', 1.1), ('hold', .7)]),
  (0,  [('hold', 1.6)]),                         # black: the truck's horn
  (15, [('hold', 3.6)]),
  (16, [('hold', 4.0)]),
  (17, [('line', 'N05', .8), ('hold', 1.2)]),
  (18, [('hold', 5.0)]),
]

t, shots, vo = 0.0, [], []
def put(k, tt): vo.append({'id': k, 't': round(tt, 3), 'd': D[k], 'kind': KIND[k], 'text': TEXT[k], **({'who': WHO[k]} if k in WHO else {})})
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
E(S[1]['a'] + .9, 'notif')                                   # ting: the order arrives
E(S[2]['a'] + .15, 'boom')                                   # title
E(S[3]['a'] + .2, 'arrive')                                  # the bike rolls up, idles
E(S[5]['a'] + .3, 'pull_off', k=0); E(S[6]['a'], 'ride')     # riding from shot 6 on
E(S[6]['a'] + .6, 'follower')                                # the second engine, behind them
E(S[7]['a'] + 1.6, 'throttle')                               # he opens the throttle: the light keeps its distance
E(S[8]['a'] + .9, 'bark'); E(S[8]['a'] + 1.5, 'bark'); E(S[8]['a'] + 2.0, 'bark'); E(S[8]['a'] + 3.4, 'bump'); E(S[8]['a'] + 3.6, 'bump')
E(S[10]['a'], 'stop'); E(S[10]['a'] + .1, 'anto_arrive')
E(S[12]['a'], 'hush')                                        # sound drains away at the photo
E(S[14]['a'] + .5, 'green')
E(L['P03']['t'] + L['P03']['d'] + .5, 'horn'); E(S[0]['a'], 'black')
E(S[15]['a'], 'morning'); E(S[16]['a'] + .5, 'notif')
E(S[18]['a'] + .4, 'screen_off')

json.dump({'dur': DUR, 'shots': shots, 'vo': vo, 'ev': sorted(ev, key=lambda e: e['t'])}, open(os.path.join(HERE, 'timeline.json'), 'w'), indent=1, ensure_ascii=False)
print('DUR', DUR); [print(x) for x in shots]
