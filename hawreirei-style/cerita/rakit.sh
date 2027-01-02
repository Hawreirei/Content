#!/bin/sh
# Rakit satu cerita agar siap dibuka/di-render: sh hawreirei-style/cerita/rakit.sh films/<judul> /tmp/<folder rakitan>   (tanpa film.js di sumber: memakai contoh.js)
set -e; L=$(cd "$(dirname "$0")/.." && pwd); F=$1; O=$2; mkdir -p "$O"
for x in fonts sprites sprites30 config.js helpers.js mathtext.js; do cp -r "$L/template/$x" "$O/"; done
cp -r "$L/kids-sticker" "$O/"; cp "$L"/cerita/index.html "$L"/cerita/panggung.js "$L"/cerita/latar.js "$O/"
if [ -f "$F/film.js" ]; then cp "$F/film.js" "$O/film.js"; else cp "$L/cerita/contoh.js" "$O/film.js"; fi
[ -d "$F/vo" ] && cp -r "$F/vo" "$O/" || true
