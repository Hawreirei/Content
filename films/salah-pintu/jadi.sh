#!/bin/sh
# sh jadi.sh [out/mix.wav]: gabungkan out/video.mp4 dengan musik (atau mix bernarasi) → out/salah-pintu.mp4
cd "$(dirname "$0")" && ffmpeg -v error -y -i out/video.mp4 -i "${1:-out/musik.wav}" -c:v copy -af "alimiter=limit=.7:attack=2:release=60:level=false" -c:a aac -b:a 256k -shortest -movflags +faststart out/salah-pintu.mp4
