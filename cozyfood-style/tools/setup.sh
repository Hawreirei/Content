#!/bin/sh
# Siapkan mesin ini untuk merender Cozyfood: Node + Playwright (Chromium), ffmpeg, Python + numpy. Aman diulang.
# Pakai: sh cozyfood-style/tools/setup.sh
set -e
H="$HOME/.cozyfood"
ada_pw() { node -e "
  const {createRequire}=require('module'), os=require('os');
  for (const b of [process.cwd()+'/', '/opt/node22/lib/node_modules/', os.homedir()+'/.cozyfood/node_modules/'])
    try { createRequire(b)('playwright'); process.exit(0); } catch {}
  process.exit(1);" 2>/dev/null; }
command -v node >/dev/null || { echo "butuh node (>= 18)"; exit 1; }
if ada_pw; then echo "playwright: ada"
else
  echo "playwright: memasang ke ~/.cozyfood (± 2 menit)"; mkdir -p "$H" && cd "$H"
  [ -f package.json ] || echo '{"private":true}' > package.json
  npm i --silent --no-audit --no-fund playwright
  npx playwright install chromium || echo "unduhan chromium diblokir: mencari yang sudah ada di mesin ini"
  cd - >/dev/null
  # Chromium yang sudah ada dipakai bila unduhannya gagal
  B=$(find "$HOME/.cache/ms-playwright" /opt/pw-browsers -path '*chrome-linux*/chrome' -type f 2>/dev/null | sort -r | head -1); [ -n "$B" ] && echo "$B" > "$H/chromium" && echo "chromium: $B"
fi
command -v ffmpeg >/dev/null && echo "ffmpeg: ada" || { echo "ffmpeg: memasang"; apt-get install -y -qq ffmpeg >/dev/null 2>&1 || { echo "pasang ffmpeg dulu"; exit 1; }; }
python3 -c "import numpy, PIL" 2>/dev/null && echo "numpy + Pillow: ada" || { pip install -q numpy pillow 2>/dev/null || pip install -q --break-system-packages numpy pillow; echo "numpy + Pillow: terpasang"; }
echo "siap"
