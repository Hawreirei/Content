#!/bin/sh
# Siapkan mesin: Node + Playwright + Chromium, ffmpeg, numpy, scipy, Pillow, soundfile. Aman diulang.
set -e
HERE=$(cd "$(dirname "$0")/../.." && pwd); sh "$HERE/toon3d-style/tools/setup.sh"
python3 -c "import scipy, soundfile" 2>/dev/null || pip install -q scipy soundfile 2>/dev/null || pip install -q --break-system-packages scipy soundfile
python3 -c "import scipy, soundfile" && echo "scipy+soundfile: ok"
