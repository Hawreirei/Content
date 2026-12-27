#!/bin/sh
# Assemble film.js (one ES module) from the sources: sh make.sh [id|en]
cd "$(dirname "$0")"
L=${1:-en}
[ -f "src/lang_$L.js" ] || { echo "no src/lang_$L.js"; exit 1; }
cat "src/lang_$L.js" src/head.js src/kit.js src/cake.js src/scene.js > film.js && echo "film.js built (LANG=$L)"
