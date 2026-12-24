#!/bin/sh
# Siapkan mesin: ffmpeg, pustaka Python, dan 3 model segmentasi (±280 MB, sekali saja).
# setup.sh potret  -> tambah BiRefNet-portrait (973 MB) untuk potongan orang yang paling bersih.
set -e
D=$(cd "$(dirname "$0")" && pwd)
command -v ffmpeg >/dev/null || { apt-get update -q && apt-get install -yq ffmpeg; }
python3 -c "import cv2, onnxruntime, pymatting, scipy, PIL, pillow_heif" 2>/dev/null ||
  python3 -m pip install -q -r "$D/requirements.txt" || python3 -m pip install -q --break-system-packages -r "$D/requirements.txt"
M=${MASKING_MODELS:-$HOME/.cache/masking-style}; mkdir -p "$M"
for f in isnet-general-use.onnx sam_vit_b_01ec64.encoder.quant.onnx sam_vit_b_01ec64.decoder.quant.onnx $([ "$1" = potret ] && echo BiRefNet-portrait-epoch_150.onnx); do
  [ -s "$M/$f" ] || { curl -fsSL --retry 3 -o "$M/$f.part" "https://github.com/danielgatis/rembg/releases/download/v0.0.0/$f" && mv "$M/$f.part" "$M/$f"; }
done
echo "siap: $M"
