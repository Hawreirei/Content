#!/bin/sh
# sh buat.sh <rekaman.mp4>  -> out/pohon-natal-25.mp4 (rekaman, frame, dan hasil tidak ikut commit)
set -e; cd "$(dirname "$0")"; mkdir -p kerja/frames out
if [ -n "$1" ]; then
  ffmpeg -v error -y -i "$1" -an -vf "fps=30,hqdn3d=2:1.5:4:4,scale=1080:1920:flags=lanczos,unsharp=5:5:0.5,eq=contrast=1.06:brightness=0.015:saturation=1.04" -q:v 2 kerja/frames/%05d.jpg &
  ffmpeg -v error -y -i "$1" -af "highpass=f=80,afftdn=nr=12:nf=-45:tn=1,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3500:t=q:w=1:g=3,acompressor=threshold=-26dB:ratio=3:attack=8:release=120:makeup=4" -ar 48000 -ac 1 kerja/suara.wav
  wait
fi
python3 mix.py; ffmpeg -v error -y -i kerja/pre.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 kerja/mix.wav
node render.mjs film.js kerja/frames video kerja/v.mp4
ffmpeg -v error -y -i kerja/v.mp4 -i kerja/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart out/pohon-natal-25.mp4
