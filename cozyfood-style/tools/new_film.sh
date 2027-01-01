#!/bin/sh
# Mulai film baru bergaya Cozyfood. Film hanya berisi film.js; mesin, aset, dan suaranya dipakai langsung dari library.
# Pakai: sh cozyfood-style/tools/new_film.sh films/<slug>
set -e
T=$(cd "$(dirname "$0")" && pwd); DST=$1
[ -z "$DST" ] && { echo "pakai: new_film.sh <folder film>"; exit 1; }
[ -e "$DST" ] && { echo "$DST sudah ada"; exit 1; }
mkdir -p "$DST"; cp "$T/../template/film.js" "$DST/film.js"; printf 'out/\n' > "$DST/.gitignore"
cat <<EOT
film baru: $DST/film.js (contoh sup tahu wortel; ganti ceritanya)
  lihat : node $T/render.mjs $DST --at 0.5,1.5,2.5 --ss 1        → out/sheet.jpg
  jadi  : sh $T/selesai.sh $DST                                    → out/final.mp4
  cek   : python3 $T/cek.py $DST 60                                → out/loncat.jpg
EOT
