#!/bin/sh
# Render penuh + suara + gabung → <folder film>/out/final.mp4.   Pakai: sh selesai.sh <folder film> [--clean] [--ss 1] …
# Render lanjut dari frame yang sudah ada; tambahkan --clean setelah mengubah kode. Film dengan mix.py sendiri memakai mix.py itu.
set -e
T=$(cd "$(dirname "$0")" && pwd); [ -f "$1/film.js" ] || { echo "pakai: selesai.sh <folder berisi film.js>"; exit 1; }
D=$(cd "$1" && pwd); shift
node "$T/render.mjs" "$D" --fps 60 --jobs "$(nproc)" "$@"
if [ -f "$D/mix.py" ]; then python3 "$D/mix.py"; else python3 "$T/mix.py" "$D" --cek; fi
ffmpeg -v error -y -i "$D/out/video.mp4" -i "$D/out/audio.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -movflags +faststart "$D/out/final.mp4"
echo "$D/out/final.mp4"
