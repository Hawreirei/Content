#!/bin/bash
# Render a film in chunks, so a container restart loses at most one chunk. A finished chunk is skipped on a rerun.
# Usage: bash render_chunks.sh <film dir> <output.mp4> [fps=30] [chunk seconds=13]
set -e
DIR=$(cd "$1" && pwd); OUT=$2; FPS=${3:-30}; CH=${4:-13}
[ -z "$OUT" ] && { echo "usage: render_chunks.sh <film dir> <output.mp4> [fps] [chunk s]"; exit 1; }
case "$OUT" in /*) ;; *) OUT="$PWD/$OUT" ;; esac      # relative to where it was called, not the film dir
mkdir -p "$(dirname "$OUT")"
cd "$DIR"; mkdir -p out/chunks
DUR=$(node -e "const s=require('fs').readFileSync('film.js','utf8');const m=s.match(/export const DURATION = ([\d.]+)/);console.log(m?m[1]:'')")
[ -z "$DUR" ] && { echo "DURATION not found in film.js"; exit 1; }
N=$(python3 -c "import math;print(math.ceil($DUR/$CH))")
for ((i=0;i<N;i++)); do
  A=$(python3 -c "print($i*$CH)"); B=$(python3 -c "print(min(($i+1)*$CH,$DUR))"); F=out/chunks/c$i.mp4
  [ -s "$F" ] && continue
  node render.mjs . --fps "$FPS" --from "$A" --to "$B" --out out/chunks/tmp.mp4 && mv out/chunks/tmp.mp4 "$F"
  echo "chunk $((i+1))/$N done"
done
for ((i=0;i<N;i++)); do echo "file 'c$i.mp4'"; done > out/chunks/list.txt
ffmpeg -v error -y -f concat -safe 0 -i out/chunks/list.txt -c copy "$OUT"
echo "done: $OUT"
