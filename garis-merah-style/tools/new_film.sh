#!/bin/sh
# Film baru gaya Garis Merah dari template. Pakai: sh garis-merah-style/tools/new_film.sh films/<slug>
set -e
SRC=$(cd "$(dirname "$0")/../template" && pwd); DST=$1
[ -z "$DST" ] && { echo "pakai: new_film.sh <folder film>"; exit 1; }
[ -e "$DST" ] && { echo "$DST sudah ada"; exit 1; }
mkdir -p "$DST/vo" "$DST/out"; DST=$(cd "$DST" && pwd); cd "$SRC"
cp -r assets fonts index.html objects.js gaya.js film.js render.mjs suara.py mix.py cek.py "$DST/"; cp vo/susun.py vo/naskah.txt "$DST/vo/"
echo "film baru di $DST: tulis ulang film.js (T, adegan, FILM), mix.py, dan vo/naskah.txt. gaya.js, objects.js, dan suara.py biarkan."
