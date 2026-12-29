#!/bin/sh
# Render penuh + musik + gabung → out/final.mp4. Hanya butuh Node + Playwright (Chromium), Python + numpy, ffmpeg.
# Render lanjut dari frame yang sudah ada; tambahkan --clean setelah mengubah kode.
set -e
D=$(cd "$(dirname "$0")" && pwd)
node "$D/render.mjs" "$D" --fps 60 --jobs "$(nproc)" "$@"
python3 "$D/mix.py"
ffmpeg -v error -y -i "$D/out/video.mp4" -i "$D/out/audio.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -movflags +faststart "$D/out/final.mp4"
echo "$D/out/final.mp4"
