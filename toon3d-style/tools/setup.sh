#!/bin/sh
# Make this machine ready to render Toon 3D: Node Playwright + Chromium, ffmpeg, numpy + Pillow.
# Safe to run again. Usage: sh toon3d-style/tools/setup.sh
set -e
have_pw() { node -e "
  const {createRequire}=require('module'), os=require('os');
  for (const b of [process.cwd()+'/', '/opt/node22/lib/node_modules/', os.homedir()+'/.toon3d/node_modules/'])
    try { createRequire(b)('playwright'); process.exit(0); } catch {}
  process.exit(1);" 2>/dev/null; }
command -v node >/dev/null || { echo "node (>= 18) is needed"; exit 1; }
if have_pw; then echo "playwright: ok"
else
  echo "playwright: installing to ~/.toon3d (± 2 min)"
  mkdir -p "$HOME/.toon3d" && cd "$HOME/.toon3d"
  [ -f package.json ] || echo '{"private":true}' > package.json
  npm i --silent --no-audit --no-fund playwright
  npx playwright install chromium || echo "chromium download blocked: looking for one already on this machine"
  cd - >/dev/null
fi
# A Chromium that is already here (Playwright cache, cloud image, Lemo-Opuscar deps) is used when the download fails.
if [ ! -s "$HOME/.toon3d/chromium" ] && [ -z "$CHROMIUM" ]; then
  B=$(find "$HOME/.cache/ms-playwright" /opt/pw-browsers /root/.cache/ms-playwright -path '*chrome-linux*/chrome' -type f 2>/dev/null | sort -r | head -1)
  [ -n "$B" ] && mkdir -p "$HOME/.toon3d" && echo "$B" > "$HOME/.toon3d/chromium" && echo "chromium: $B"
fi
command -v ffmpeg >/dev/null && echo "ffmpeg: ok" || { echo "ffmpeg: installing"; (apt-get install -y -qq ffmpeg || pip install -q imageio-ffmpeg) >/dev/null 2>&1; }
python3 -c "import numpy, PIL" 2>/dev/null && echo "numpy+Pillow: ok" || { pip install -q numpy pillow 2>/dev/null || pip install -q --break-system-packages numpy pillow; echo "numpy+Pillow: installed"; }
echo "ready"
