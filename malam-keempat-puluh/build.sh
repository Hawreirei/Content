#!/bin/sh
# One command: "Malam Keempat Puluh" (Horor Nusantara, 9:16)
#   sh build.sh        rebuild timeline, picture (24 fps, 1080×1920), mix, subtitles and the final film into this folder
# Needs the Lemo-Opuscar library (LIB) with its core tier, and ffmpeg 7+ on PATH for the master (mux.sh).
# The voice lines are already in voices/ (ElevenLabs, see ../VOICE_CAST.md); nothing here calls ElevenLabs.
set -e
LIB=${LIB:-/root/lemo-opuscar}
export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
mkdir -p "$HERE/out"
python3 "$HERE/build_timeline.py"
cd "$LIB"
node core/render/video.mjs "$HERE" --fps 24 --workers 3 --size 1080x1920 --q "film=1&ss=1" --out "$HERE/out/video.mp4"
"$LIB/.venv/bin/python" "$HERE/mix.py"
python3 - "$HERE" <<'PY'
import json, sys; H = sys.argv[1]; T = json.load(open(H + '/timeline.json'))
cues = [{'t0': v['t'], 't1': round(v['t'] + max(1.8, v['d'] + .6), 3), 'text': (v.get('who', '') + ': ' if v['kind'] == 'dlg' else ('— ' if v['kind'] == 'voice' else '')) + v['text']} for v in T['vo']]
json.dump(cues, open(H + '/out/cues.json', 'w'), ensure_ascii=False)
PY
"$LIB/.venv/bin/python" core/render/srt.py "$HERE/out/cues.json" "$HERE/malam-keempat-puluh.srt"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/malam-keempat-puluh.mp4" 24 0
