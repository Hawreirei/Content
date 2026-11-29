# Empat dunia: satu karakter, empat gaya (9:16)

Oren (karakter jeruk kecil) berjalan melewati empat dunia, masing-masing dibuat dengan alat yang berbeda.
Semua panel memakai timing yang sama (`timing.py` / `timing.js`): 4 segmen × 3,5 dtk, 30 fps, 420 frame, panel 1080×420.

| # | Dunia | Alat | Gaya |
|---|---|---|---|
| 1 | `python/world.py` | Pillow + NumPy | cat air + pensil di kertas, garis "boil" tiap 3 frame |
| 2 | `motioncanvas/src/scenes/world.tsx` | Motion Canvas 3 | vektor datar, kartu kode yang menyorot baris aktif |
| 3 | `threejs/index.html` | Three.js | 3D low-poly, bayangan lembut, partikel serbuk sari |
| 4 | `blender/scene.py` | Blender 5 (`bpy`, Cycles) | sinematik: langit fisik, DOF, rumput ribuan bilah |

## Render

```bash
pip install numpy pillow                                  # dunia 1
python3 python/world.py                                   # -> out/python/

cd motioncanvas && npm i && npx vite                      # dunia 2: buka localhost:9000, tekan RENDER
                                                          # -> motioncanvas/output/project/

cd threejs && npm i && cd .. && python3 -m http.server 8123 &
node threejs/render.cjs                                   # dunia 3 -> out/threejs/

python3 -m venv bpyenv && bpyenv/bin/pip install bpy numpy
bpyenv/bin/python blender/scene.py 0 420 16               # dunia 4 -> out/blender/ (±1 jam CPU)

python3 compose.py                                        # -> empat-dunia.mp4 (1080×1920)
```

Blender merender frame ganjil sebelum frame 315 (saat Oren belum masuk) hanya setiap 2 frame;
`compose.py` memakai frame genap sebelumnya untuk mengisi celahnya.
