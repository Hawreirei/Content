#!/bin/sh
# Start a new film in the Toon 3D style.
# Usage: sh toon3d-style/tools/new_film.sh /home/claude/<slug>
set -e
HERE=$(cd "$(dirname "$0")/.." && pwd); DST=$1
[ -z "$DST" ] && { echo "usage: new_film.sh <film dir>"; exit 1; }
[ -e "$DST" ] && { echo "$DST already exists"; exit 1; }
cp -r "$HERE/template" "$DST"
rm -rf "$DST/out"; mkdir -p "$DST/out"
echo "new Toon 3D film at $DST (film.js is the example: rewrite its story, keep engine.js and props.js)"
