#!/bin/sh
# Siapkan mesin untuk vlog-style (sekali per mesin, ±350 MB): pustaka, SAM + benda utama (masking-style), matting orang (RVM), pelacak tangan, emoji.
set -e
D=$(cd "$(dirname "$0")" && pwd)
command -v ffmpeg >/dev/null && ldconfig -p | grep -q libEGL.so.1 && ldconfig -p | grep -q libGLESv2.so.2 && [ -f /usr/share/fonts/truetype/noto/NotoColorEmoji.ttf ] ||
  { apt-get update -q >/dev/null; apt-get install -yq ffmpeg libegl1 libgles2 fonts-noto-color-emoji >/dev/null; }
sh "$D/../../masking-style/tools/setup.sh"
python3 -c "import mediapipe" 2>/dev/null || python3 -m pip install -q mediapipe || python3 -m pip install -q --break-system-packages mediapipe
M=${MASKING_MODELS:-$HOME/.cache/masking-style}
ambil() { [ -s "$M/$1" ] || { curl -fsSL --retry 3 -o "$M/$1.part" "$2" && mv "$M/$1.part" "$M/$1"; }; }
ambil rvm_mobilenetv3_fp32.onnx https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx
ambil hand_landmarker.task https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task
echo "vlog-style siap"
