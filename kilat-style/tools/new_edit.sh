#!/bin/sh
# new_edit.sh <proyek> klip1.mp4 klip2.mov foto3.jpg ...   -> salin bahan, tulis draf edit.json, buat lembar koordinat out/klip.jpg
set -e
[ $# -ge 4 ] || { echo "pakai: new_edit.sh <proyek> <minimal 3 klip/foto>"; exit 1; }
D=$(cd "$(dirname "$0")" && pwd); P=$1; shift
mkdir -p "$P/klip" "$P/masks" "$P/out"
exec python3 "$D/draft.py" "$P" "$@"
