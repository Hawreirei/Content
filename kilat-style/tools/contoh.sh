#!/bin/sh
# contoh.sh <proyek>   -> buat enam klip contoh dan edit.json-nya; lanjutkan dengan render.py <proyek>
set -e
D=$(cd "$(dirname "$0")/../template/contoh" && pwd); mkdir -p "$1"; node "$D/klip.mjs" "$1"; cp "$D/edit.json" "$1/edit.json"; echo "siap: $1"
