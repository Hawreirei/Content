#!/bin/sh
# Mulai film baru bergaya Cozyfood.
# Pakai: sh cozyfood-style/tools/new_film.sh films/<slug>
set -e
HERE=$(cd "$(dirname "$0")/.." && pwd); DST=$1
[ -z "$DST" ] && { echo "pakai: new_film.sh <folder film>"; exit 1; }
[ -e "$DST" ] && { echo "$DST sudah ada"; exit 1; }
mkdir -p "$DST/tools"
for f in "$HERE"/template/*; do [ "$(basename "$f")" = out ] || cp -r "$f" "$DST/"; done
cp "$HERE/tools/suara.py" "$HERE/tools/cek.py" "$DST/tools/"
echo "film baru di $DST: tulis ulang adegan di film.js dan suaranya di mix.py, lalu sh $DST/selesai.sh"
