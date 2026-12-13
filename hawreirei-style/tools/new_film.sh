#!/bin/sh
# Start a new film from the house-style template.
# Usage: sh hawreirei-style/tools/new_film.sh /home/claude/<slug> [mode]
#   mode: a folder under modes/ (cpns-sketch); Toon 3D has its own: toon3d-style/tools/new_film.sh; omitted = house template
set -e
HERE=$(cd "$(dirname "$0")/.." && pwd); DST=$1; MODE=$2
[ -z "$DST" ] && { echo "usage: new_film.sh <film dir> [mode]"; exit 1; }
[ -e "$DST" ] && { echo "$DST already exists"; exit 1; }
SRC="$HERE/template"; [ -n "$MODE" ] && SRC="$HERE/modes/$MODE/template"
[ -d "$SRC" ] || { echo "no template at $SRC"; exit 1; }
cp -r "$SRC" "$DST"
rm -f "$DST/vo/el/align.json" "$DST/vo/el/env.json" "$DST/vo/el/lines.txt"
mkdir -p "$DST/out" "$DST/review"
cp "$HERE/tools/review.sh" "$DST/review.sh"; chmod +x "$DST/review.sh"
echo "new film at $DST from ${MODE:-house} template (film.js is the example: rewrite its story, keep the style blocks)"
