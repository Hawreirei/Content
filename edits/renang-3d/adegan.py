"""Naskah gerak contoh 3D: pose Hariri membetulkan kacamata, Uka gaya bebas, lintasan kamera.  python adegan.py <keluar> <pelat> foto|video ..."""
import bpy, sys, os, time, numpy as np; bpy.ops.wm.read_factory_settings(use_empty=True)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from orang import *; from dunia import *; import dunia
sc = bpy.context.scene

def cubit(o, s_):     # titik jepit ibu jari + telunjuk
    B = o.rig.pose.bones; return (B[f"finger1-3.{s_}"].tail + B[f"finger2-3.{s_}"].tail) / 2
def pose_hariri(o, t=0., buka=0., geleng=0., lepas=0.):
    """Tangan di kacamata. buka 0..1 = tangan kiri menarik tali; lepas 0..1 = tali terlepas dari jari; geleng derajat."""
    o.nol(); o.putar("spine03", x=6); o.putar("spine01", x=5); o.putar("neck02", x=9); o.putar("head", x=8, z=geleng); o.putar("clavicle.L", z=8, y=-6); o.putar("clavicle.R", z=-8, y=6); bpy.context.view_layer.update()
    H = o.dunia_rig("head"); R3 = H.to_3x3(); jl = o.jepit["L"] + Vector(TARIK) * (max(buka, 0) if lepas == 0 else 1) + Vector((.055, -.035, .012)) * lepas; jr = o.jepit["R"].copy()
    for s_, p, jr_, nrm in (("L", jl, (-.10, .22, .95), (-.95, .30, .0)), ("R", jr, (.12, .10, .98), (.92, .40, .0))):
        q = 1 if s_ == "L" else -1; ke = H @ p; W = ke + R3 @ Vector((q * .050, -.01, -.085)); lem = lepas if s_ == "L" else 0; jari = tuple(np.array((40, 47, 52, 56)) * (1 - .65 * lem))
        for _ in range(5):         # arah telapak tetap; pergelangan digeser sampai ujung jari tepat di tali
            o.anggota(s_, "tangan", W, W + Vector((q * .26, -.40, -1.)), 0); o.telapak(s_, W + R3 @ Vector(jr_), R3 @ Vector(nrm)); o.jari(s_, jari, 30 - 20 * lem); bpy.context.view_layer.update(); W = W + (ke - cubit(o, s_))

def dunia_rig(self, n):    # kerangka acuan kepala: asal di tengah mata, sumbu sejajar rig saat diam, ikut gerak kepala
    p = self.rig.pose.bones[n]; b = self.rig.data.bones[n]; c = (self.jt["eye.L____head"] + self.jt["eye.R____head"]) / 2; return p.matrix @ b.matrix_local.inverted() @ Matrix.Translation(Vector(c))
Orang.dunia_rig = dunia_rig
def telapak(self, sisi, ke, normal):
    """Arahkan pergelangan supaya jari menuju `ke` dan telapak menghadap `normal`."""
    n = f"wrist.{sisi}"; b = self.rig.data.bones; p = self.rig.pose.bones[n]; bpy.context.view_layer.update(); M = p.matrix.copy(); D = M @ p.bone.matrix_local.inverted(); f0 = (b[f"finger3-1.{sisi}"].head_local - b[n].head_local).normalized(); lat = (b[f"finger2-1.{sisi}"].head_local - b[f"finger5-1.{sisi}"].head_local).normalized(); n0 = (f0.cross(lat) if sisi == "L" else lat.cross(f0)).normalized()   # arah telapak saat diam
    f1 = (Vector(ke) - M.translation).normalized(); n1 = Vector(normal); n1 = (n1 - f1 * n1.dot(f1)).normalized(); A = Matrix((f0, n0, f0.cross(n0))).transposed(); B = Matrix((f1, n1, f1.cross(n1))).transposed(); X = (B @ A.transposed() @ p.bone.matrix_local.to_3x3()).to_4x4(); X.translation = M.translation; p.matrix = X; p.scale = (1, 1, 1); bpy.context.view_layer.update()
Orang.telapak = telapak


KY = [(0., (-.02, -.06, .48), (.5, -.2, .4)), (.15, (.0, -.10, .47), (.5, -.2, .4)), (.28, (.06, -.28, .36), (.55, -.1, .4)), (.42, (-.02, -.40, .05), (.6, -.15, .1)), (.55, (.02, -.26, -.34), (.5, .0, -.1)), (.64, (.06, .02, -.46), (.4, .5, -.1)), (.76, (.20, .22, -.12), (.35, 1., .05)), (.88, (.10, .16, .30), (.4, 1., .2))]
def siklus(ph, j):
    from scipy.interpolate import CubicSpline
    if not hasattr(siklus, "f"): t = [k[0] for k in KY] + [1.]; siklus.f = [CubicSpline(t, [k[q] for k in KY] + [KY[0][q]], bc_type="periodic") for q in (1, 2)]
    return siklus.f[j](ph % 1)
def pose_renang(o, ph, dongak=-22., napas=0., tendang=1.):
    """Gaya bebas, satu siklus per ph. Ruang rig: +X kiri badan, -Y depan (dasar kolam), +Z arah maju."""
    o.nol(); gl = -27 * np.cos(2 * np.pi * (ph - .1)); o.putar("root", z=gl, x=1.5 * np.sin(4 * np.pi * ph)); bpy.context.view_layer.update()
    for s_, q in (("L", 1), ("R", -1)):
        z = 2 * np.pi * ph * 3 + (0 if q > 0 else np.pi); a = 13 * tendang * np.sin(z); o.putar(f"upperleg01.{s_}", x=a - 4, y=q * 6.5); bpy.context.view_layer.update(); o.putar(f"lowerleg01.{s_}", x=(6 + 9 * np.sin(z - 1.1)) * tendang); bpy.context.view_layer.update(); o.putar(f"foot.{s_}", x=62 + 14 * np.sin(z - 1.8), z=-q * 6); bpy.context.view_layer.update()
    for n in ("neck01", "neck02", "neck03"): o.putar(n, z=-gl * .28, x=dongak * .2); bpy.context.view_layer.update()
    o.putar("head", z=-gl * .16 + napas, x=dongak * .4); bpy.context.view_layer.update(); R = Matrix.Rotation(np.radians(gl * .55), 3, "Z")
    for s_, q in (("L", 1), ("R", -1)):
        p = ph + (0 if q > 0 else .5); m = np.array([q, 1, 1]); f = p % 1; naik = 12 * np.exp(-((((f + .5) % 1) - .5) / .16) ** 2); o.putar(f"clavicle.{s_}", y=-q * naik); bpy.context.view_layer.update(); A = o.rig.pose.bones[f"upperarm01.{s_}"].matrix.translation.copy(); W = A + R @ Vector(siklus(p, 0) * m); o.anggota(s_, "tangan", W, A + R @ Vector(siklus(p, 1) * m))
        E = o.rig.pose.bones[f"lowerarm01.{s_}"].matrix.translation; W = o.rig.pose.bones[f"wrist.{s_}"].matrix.translation.copy(); arah = (W - E).normalized(); tarik = .28 < f < .64; o.telapak(s_, W + arah * .1 + Vector((0, 0, -.03 if tarik else .0)), Vector((0, -1, -.15)) if not tarik else Vector((0, -.35, -1))); o.jari(s_, (9, 7, 8, 12), 8)
    bpy.context.view_layer.update()

# ---------------- naskah waktu (detik sejak gambar dibekukan) ----------------
FPS, LAMA = 30, 8.6; ss = lambda a, b, t: (lambda q: q * q * (3 - 2 * q))(np.clip((t - a) / (b - a), 0, 1)); KEPALA = np.array([.42, 2.42, .60]); JEPRET = 2.95; GESER = 1.3
uy = lambda t: 3.15 + .24 * t + .95 * max(0, t - 4.9); ux = lambda t: -.64 + .015 * t          # posisi kaki Uka
def tarikan(t): return ss(1.25, 2.75, t) * (1 + .05 * np.sin(t * 41)) if t < JEPRET else np.exp(-(t - JEPRET) * 30) - .10 * np.exp(-(t - JEPRET) * 9) * np.sin((t - JEPRET) * 60)
def kamera(t):
    from scipy.interpolate import PchipInterpolator as P
    U = lambda q, x, y, z: (ux(q) + x, uy(q) + y, z)
    A = (0, 6, TK + 6 * np.tan(PITCH)); K = [(0, (0, 0, TK), A, 17.34), (1.45, (.0, .16, TK + .012), (.03, 6, TK + 6 * np.tan(PITCH) - .10), 17.6), (2.0, (-.16, .98, .40), (.22, 3.6, .66), 18.5), (2.45, (-.29, 1.70, .60), (.40, 2.5, .605), 22), (2.9, (-.25, 1.92, .650), (.42, 2.43, .60), 24), (3.9, (-.19, 2.00, .640), (.43, 2.43, .597), 25.5), (4.55, (-.17, 2.04, .62), (.43, 2.44, .595), 26), (4.86, (-.30, 2.62, .42), (-.10, 4.2, .14), 21), (5.14, U(5.14, .95, -.35, .03), U(5.14, 0, 1.10, -.08), 17),
         (5.42, U(5.42, 1.28, .80, -.36), U(5.42, 0, 1.20, -.16), 15.5), (5.85, U(5.85, 1.36, 1.30, -.46), U(5.85, 0, 1.30, -.14), 15.5), (6.8, U(6.8, 1.28, 1.95, -.46), U(6.8, 0, 1.38, -.12), 16), (7.6, U(7.6, .72, 2.52, -.40), U(7.6, 0, 1.50, -.10), 18), (8.2, U(8.2, .22, 2.70, -.33), U(8.2, 0, 1.58, -.10), 19), (8.75, U(8.75, .02, 1.98, -.28), U(8.75, 0, 1.40, -.08), 19)]
    T_ = [k[0] for k in K]; g = [P(T_, np.array([k[q] for k in K]))(t) for q in (1, 2, 3)]; return g

def susun(D, h, u, dari, sampai):
    """Kunci semua gerak untuk frame dari..sampai (ditambah satu di tiap ujung untuk kabur gerak)."""
    F = range(dari - 1, sampai + 2); vis = [o for x in (h, u) for o in x.koleksi.objects if o.type != "ARMATURE"]
    for o in vis: o.hide_viewport = True
    lama = {}
    def kunci(o, f):
        for p in o.rig.pose.bones:
            q = p.rotation_quaternion.copy(); a = lama.get((o.nama, p.name))
            if a and a.dot(q) < 0: q.negate(); p.rotation_quaternion = q
            if a is None or (a - q).magnitude > 1e-6 or p.name in ("head",): p.keyframe_insert("rotation_quaternion", frame=f)
            lama[(o.nama, p.name)] = q
    for f in F:
        t = f / FPS; sc["waktu"] = float(t); sc["ux"], sc["uy"] = float(ux(t)), float(uy(t) + .10); [sc.keyframe_insert(f'["{k}"]', frame=f) for k in ("waktu", "ux", "uy")]
        te = t - GESER                                    # waktu peristiwa Hariri (tarik tali -> jepret)
        if te < 3.8 or f == F[0]:
            b = float(tarikan(te)); e = max(0, te - JEPRET); kaget = np.exp(-e * 7) * (te >= JEPRET); pose_hariri(h, te, b, geleng=1.5 * np.sin(te * 2.1) + 5 * max(b, 0) * (te < JEPRET) - 10 * kaget * np.cos(e * 26), lepas=float(ss(-.03, .12, e)) if te >= JEPRET else 0); kunci(h, f)
        n = ss(1.3, 2.6, te); e = te - JEPRET; k = 1. if 0 <= e < .10 else float(1 - ss(.10, .22, e)) if e >= 0 else float(np.exp(-((te - 1.75) / .05) ** 2))
        h.ekspresi(f, kesal=float(.45 + .45 * n - .5 * ss(0, .3, e)), sipit_L=float(.35 + .65 * n - .8 * ss(.2, .5, e)), sipit_R=float(.2 + .25 * n), meringis=float(.35 * n * (1 - ss(.05, .4, e))), kedip=k * .9, bingung=float(.9 * ss(.15, .5, e)), manyun=float(.75 * ss(.2, .55, e)))
        for o in h.kaca:
            if o.data.shape_keys: q = o.data.shape_keys.key_blocks["tarik"]; q.value = float(np.clip(tarikan(te), -.2, 1.1)); q.slider_min = -.5; q.slider_max = 1.5; q.keyframe_insert("value", frame=f)
        ph = 1.02 * t + .10; pose_renang(u, ph, tendang=.35 + .65 * ss(4.4, 5.0, t), dongak=-46 + 24 * ss(4.4, 5.0, t) - 34 * ss(7.0, 7.6, t)); kunci(u, f); u.rig.location = (ux(t), uy(t), -.085 - .03 * ss(4.4, 5.1, t) + .015 * np.sin(2 * np.pi * ph * 2)); u.rig.keyframe_insert("location", frame=f); u.ekspresi(f, senyum=float(.35 + .55 * ss(6.8, 7.5, t)), buka=float(.12 * ss(6.8, 7.5, t)))
        p, q, l = kamera(t); c = D["kamera"]; c.location = p; r_ = (Vector(q) - Vector(p)).to_track_quat("-Z", "Y"); c.rotation_mode = "QUATERNION"; a = lama.get("kam"); a and a.dot(r_) < 0 and r_.negate(); lama["kam"] = r_.copy(); c.rotation_quaternion = r_; c.data.lens = float(l); d = c.data.dof; d.use_dof = True; d.focus_distance = float((Vector(KEPALA) - Vector(p)).length) if te < 3.4 else 3.; d.aperture_fstop = float(22 - 19. * ss(.7, 1.3, te) * (1 - ss(3.3, 3.5, te)))
        c.keyframe_insert("location", frame=f); c.keyframe_insert("rotation_quaternion", frame=f); c.data.keyframe_insert("lens", frame=f); d.keyframe_insert("focus_distance", frame=f); d.keyframe_insert("aperture_fstop", frame=f)
    for o in vis: o.hide_viewport = False

def gelembung(D, u, dari, sampai):
    """Butir udara: dari mulut, tangan, dan kendangan kaki Uka."""
    m = bpy.data.materials.new("gelembung"); n = N(m); lw = n("LayerWeight", .35).outputs[1]; n.keluar(n("MixShader", n.mt("ADD", .10, n.mt("MULTIPLY", lw, .85)), n("BsdfTransparent").outputs[0], n("Emission", (.80, 1., 1., 1.), 1.05).outputs[0]).outputs[0]); m["air"] = 1
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1); me = bpy.context.object.data; bpy.data.objects.remove(bpy.context.object); me.materials.append(m); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); r = np.random.default_rng(4)
    for i in range(620):
        t0 = 4.95 + 3.8 * r.random(); j = i % 5; hidup = r.uniform(.5, 1.1); f0, f1 = int(t0 * FPS), int((t0 + hidup) * FPS)
        if f1 < dari or f0 > sampai: r.random(9); continue
        a = r.random(9); y = uy(t0); x = ux(t0)
        P0 = (x + .10 * (a[0] - .5), y + 1.55, -.20) if j == 0 else (x + (.22 if a[0] > .5 else -.22) + .1 * (a[1] - .5), y + 1.55 + .5 * a[2], -.10 - .35 * a[3]) if j < 3 else (x + .30 * (a[0] - .5), y - .05 + .25 * a[1], -.03 - .25 * a[2]); R = .0022 + .012 * a[4] ** 4
        o = bpy.data.objects.new("g", me); sc.collection.objects.link(o); o.scale = (R,) * 3; o.visible_shadow = False
        for k in range(5): q = k / 4; o.location = (P0[0] + .05 * np.sin(9 * q + 6 * a[5]) * q, P0[1] + .84 * (uy(t0 + hidup * q) - uy(t0)) - .05 * q, min(-R - .004, P0[2] + (.16 + R * 14) * hidup * q)); o.keyframe_insert("location", frame=f0 + q * (f1 - f0))
        for f, s_ in ((f0 - 1, 0), (f0, 1), (f1 - 2, 1), (f1, 0)): o.scale = (R * s_,) * 3; o.keyframe_insert("scale", frame=f)

def berkas(D):          # berkas cahaya dari permukaan
    m = bpy.data.materials.new("berkas"); n = N(m); uv = n("SeparateXYZ", n("UVMap").outputs[0]).outputs; a = n.mt("MULTIPLY", n.mt("POWER", n.mt("SINE", n.mt("MULTIPLY", uv[0], 3.14159)), 2.), n.mt("POWER", uv[1], 1.4)); lp = n("LightPath").outputs[0]; n.keluar(n("AddShader", n("BsdfTransparent").outputs[0], n("Emission", (.55, 1., .95, 1.), n.mt("MULTIPLY", n.mt("MULTIPLY", a, .16), lp)).outputs[0]).outputs[0]); m["air"] = 1; r = np.random.default_rng(12)
    for i in range(16): x, y, w = r.uniform(-3, 4.5), r.uniform(4.5, 15), r.uniform(.18, .55); o = jala("berkas", [(x, y, -.01), (x + w, y, -.01), (x + w * 1.5 + .55, y + .25, DASAR), (x + .35, y + .25, DASAR)], [(0, 1, 2, 3)], m, [(0, 1), (1, 1), (1, 0), (0, 0)]); o.visible_shadow = o.visible_diffuse = o.visible_glossy = False

def pita_emas(D):      # garis cahaya: jejak Uka dari tepi kolam (penjelas gaya "ILUSTRASI")
    m = bpy.data.materials.new("emas"); n = N(m); uv = n("SeparateXYZ", n("TexCoord").outputs["Generated"]).outputs; g = n.mt("POWER", n.mt("SINE", n.mt("MULTIPLY", uv[0], 3.14159)), 1.3); n.keluar(n("AddShader", n("BsdfTransparent").outputs[0], n("Emission", (1., .72, .12, 1.), n.mt("MULTIPLY", g, .85)).outputs[0]).outputs[0]); m["air"] = 1
    o = jala("emas", [(-.5, 0, 0), (.5, 0, 0), (.5, 1, 0), (-.5, 1, 0)], [(0, 1, 2, 3)], m); o.visible_shadow = o.visible_diffuse = o.visible_glossy = False; y0 = TEPI + .1
    for f in range(int(4.8 * FPS), int(LAMA * FPS) + 2): t = f / FPS; o.location = (ux(t), y0, -.34); o.scale = (.10, max(.01, (uy(t) + .1 - y0) * ss(5.2, 6.0, t)), 1); o.keyframe_insert("location", frame=f); o.keyframe_insert("scale", frame=f)
    D["emas"] = o

if __name__ == "__main__":
    keluar, pelat, mode, *a = sys.argv[1:]; x, y, spp = (int(v) for v in os.environ.get("UKURAN", "432,768,10").split(",")); siapkan(sc, x, y, spp); D = bangun(sc, pelat); h, u = hariri(), uka(); kacamata(h); kacamata(u)
    basahi(D["air"], *h.koleksi.objects, *u.koleksi.objects); h.rig.location = (.545, 2.50, -.880); sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .08; sc.cycles.adaptive_min_samples = 4; h.rig.rotation_euler = (0, 0, np.radians(-68)); u.rig.rotation_euler = Matrix(((-1, 0, 0), (0, 0, 1), (0, 1, 0))).to_euler(); a = [int(v) for v in a]; daftar = a if mode == "foto" else list(range(a[0], a[1], a[2] if len(a) > 2 else 1)); os.makedirs(keluar, exist_ok=True)
    t0 = time.time(); berkas(D); pita_emas(D); gelembung(D, u, min(daftar), max(daftar))
    sc.cycles.denoising_prefilter = "FAST"; sc.cycles.denoising_quality = "BALANCED"
    if mode == "video": susun(D, h, u, min(daftar), max(daftar)); sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = .38
    print("susun", round(time.time() - t0, 1), flush=True)
    if mode == "ukur":
        susun(D, h, u, daftar[0], daftar[-1]); sc.render.use_motion_blur = True; c = sc.cycles
        for nama, k in (("awal", {}), ("denoise cepat", dict(denoising_prefilter="FAST", denoising_quality="BALANCED")), ("spp1", dict(samples=1)), ("spp1 tanpa denoise", dict(use_denoising=False)), ("spp8 tanpa denoise", dict(samples=8))):
            for a_, b_ in k.items(): setattr(c, a_, b_)
            sc.frame_set(daftar[1]); sc.frame_set(daftar[0]); t = time.time(); sc.render.filepath = keluar + "/ukur.png"; bpy.ops.render.render(write_still=True); print(nama, round(time.time() - t, 1), flush=True)
        sys.exit()
    for f in daftar:
        t = time.time()
        if mode == "foto": susun(D, h, u, f, f)
        sc.frame_set(f); di = D["kamera"].location.z < 0; sc["bawah"] = 1. if di else 0.; D["latar"].hide_render = bool(di); D["dek"].hide_render = bool(di); D["pantul"].hide_render = bool(di); D["emas"].hide_render = not di; [setattr(o, "hide_render", bool(di) and o.type != "ARMATURE" or o.type == "ARMATURE") for o in h.koleksi.objects]; [setattr(o, "hide_render", not di) for o in sc.objects if o.name.split(".")[0] in ("g", "berkas")]; h.rig.update_tag(); sc.frame_set(f)
        sc.render.filepath = f"{keluar}/{f:04d}.png"; t1 = time.time(); bpy.ops.render.render(write_still=True); print("gambar", f, round(t1 - t, 1), round(time.time() - t1, 1), flush=True)
