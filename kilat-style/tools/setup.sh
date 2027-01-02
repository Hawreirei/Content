#!/bin/sh
# Siapkan mesin sekali: ffmpeg, pustaka Python, dan model pemotong (SAM + subjek) yang dipakai bersama gaya Masking.
exec sh "$(cd "$(dirname "$0")" && pwd)/../../masking-style/tools/setup.sh" "$@"
