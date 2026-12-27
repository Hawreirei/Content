#!/bin/sh
# Start a new blok3d film: copies the template and builds film.js.
# Usage: sh new_film.sh <film dir> [id|en]
set -e
HERE=$(cd "$(dirname "$0")/.." && pwd); DST=$1
[ -z "$DST" ] && { echo "usage: new_film.sh <film dir> [id|en]"; exit 1; }
[ -e "$DST" ] && { echo "$DST already exists"; exit 1; }
cp -r "$HERE/assets/template" "$DST"
rm -rf "$DST/out"; mkdir -p "$DST/out"
sh "$DST/make.sh" "${2:-id}"
echo "new blok3d film at $DST: rewrite src/head.js (story, cards, shots, camera) and src/scene.js (sets, action); keep engine.js, blok.js, src/kit.js"
