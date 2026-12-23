#!/bin/sh
# sh new_edit.sh <folder-proyek> <foto...>   salin foto, buat draf edit.json + peta koordinat
set -e
D=$(cd "$(dirname "$0")" && pwd); P=$1; shift
mkdir -p "$P/photos"; [ $# -eq 0 ] || cp "$@" "$P/photos/"
python3 "$D/draft.py" "$P"
