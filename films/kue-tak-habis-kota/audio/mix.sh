#!/bin/sh
# VO + backsound mix for the film (138.6 s). Usage: sh mix.sh vo.mp3 music.m4a film.mp4 out.mp4
# The music loops with a 2 s crossfade, sits at -27 LUFS and ducks under the voice; the voice goes to about -14 LUFS.
VO=$1; MU=$2; FILM=$3; OUT=$4; D=138.6
ffmpeg -v error -y -i "$MU" -i "$MU" -filter_complex "[0][1]acrossfade=d=2:c1=tri:c2=tri,atrim=0:$D,asetpts=N/SR/TB,loudnorm=I=-27:TP=-6:LRA=7,afade=t=in:d=0.4,afade=t=out:st=137.1:d=1.5[m]" -map "[m]" -ar 48000 -ac 2 /tmp/_bed.wav
ffmpeg -v error -y -i "$VO" -af "loudnorm=I=-15:TP=-2:LRA=9,aresample=48000,pan=stereo|c0=c0|c1=c0,apad=whole_dur=$D" /tmp/_vo.wav
ffmpeg -v error -y -i /tmp/_bed.wav -i /tmp/_vo.wav -filter_complex "[1]asplit=2[v][sc];[0][sc]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=450:makeup=1[duck];[duck][v]amix=inputs=2:duration=longest:normalize=0,volume=-1.1dB,alimiter=limit=0.89[a]" -map "[a]" -t $D -c:a aac -b:a 192k /tmp/_mix.m4a
ffmpeg -v error -y -i "$FILM" -i /tmp/_mix.m4a -map 0:v -map 1:a -c:v copy -c:a copy -shortest "$OUT"
