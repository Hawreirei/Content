"""Slowmo + penjernih. 1) RIFE v4.6 menyisipkan frame (sumbernya timelapse, jarak antar frame ±0,5 detik).
2) Real-ESRGAN 2x hanya di jalur orang, dicampur 55:45 dengan gambar asli supaya wajah tetap wajah aslinya."""
import sys, os, cv2, numpy as np
from edl import schedule
W = sys.argv[1]
Y0, Y1 = 396, 796
name = lambda i, f: f"{W}/h/{i:04d}_{round(f*100):02d}.jpg"
rd = lambda i: cv2.imread(f"{W}/c/{i:04d}.png")

def main(part, of):
    os.makedirs(W + "/h", exist_ok=True); import ncnn
    from rife_ncnn_vulkan_python import Rife
    T = max(1, 4 // of); r = Rife(gpuid=-1, model=W + "/whl/models/rife-v4.6", num_threads=T, width=576, height=1024)
    M = W + "/whl/resr/x/realesrgan_ncnn_py/models/realesr-animevideov3-x2"
    net = ncnn.Net(); net.opt.num_threads = T; net.load_param(M + ".param"); net.load_model(M + ".bin")
    ramp = np.clip(np.minimum(np.arange(2 * (Y1 - Y0)), np.arange(2 * (Y1 - Y0))[::-1]) / 48, 0, 1)[:, None, None].astype(np.float32) * .55
    for i, f in sorted(set(schedule()))[part::of]:
        q = name(i, f)
        if os.path.exists(q): continue
        im = r.process_cv2(rd(i), rd(i + 1), f) if f else rd(i)
        big = cv2.resize(im, (1152, 2048), interpolation=cv2.INTER_LANCZOS4)
        a = np.ascontiguousarray(im[Y0:Y1, :, ::-1].transpose(2, 0, 1).astype(np.float32) / 255); x = ncnn.Mat(a).clone()
        e = net.create_extractor(); e.input("data", x); _, o = e.extract("output")
        o = np.clip(np.array(o), 0, 1).transpose(1, 2, 0)[:, :, ::-1] * 255; z = big[2 * Y0:2 * Y1].astype(np.float32)
        big[2 * Y0:2 * Y1] = np.clip(z + (o - z) * ramp, 0, 255).astype(np.uint8)
        cv2.imwrite(q + ".tmp.jpg", big, [1, 96]); os.rename(q + ".tmp.jpg", q)

if __name__ == "__main__": main(int(sys.argv[2]), int(sys.argv[3]))
