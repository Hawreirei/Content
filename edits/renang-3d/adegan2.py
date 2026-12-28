"""Adegan bermain (tanpa lomba): duet bawah air, ciprat-cipratan, senyum dari atas, tos.
python adegan2.py <keluar> <pelat> <selam|duet|ciprat|senyum|tos> <foto|video> ..."""
from adegan import *
V3 = Vector; TAU = 2 * np.pi
def lintas(K):          # titik kunci [(t, nilai...)] -> fungsi halus tanpa melewati batas
    from scipy.interpolate import PchipInterpolator as P
    T_ = [k[0] for k in K]; f = P(T_, np.array([np.concatenate([np.atleast_1d(np.array(q, float)) for q in k[1:]]) for k in K])); return lambda t: f(np.clip(t, T_[0], T_[-1]))
def waktu_lambat(potong):   # [(t0, t1, laju)] -> fungsi waktu gerak: di luar potongan lajunya 1
    x = np.arange(-1, 12, 1 / 600); v = np.ones_like(x)
    for a, b, l in potong: v -= (1 - l) * (np.clip((x - a) / .06, 0, 1) * np.clip((b - x) / .10, 0, 1))
    y = np.cumsum(v) / 600; y -= np.interp(0, x, y); return lambda t: float(np.interp(t, x, y))
def tangan(o, s_, W, jari_, telapak_, kutub=None, tekuk=(10, 10, 12, 16), jempol=10):   # semua di ruang rig
    q = 1 if s_ == "L" else -1; W = V3(W); o.anggota(s_, "tangan", W, W + V3(kutub or (q * .35, .05, -1.)), 0); o.telapak(s_, W + V3(jari_), V3(telapak_)); o.jari(s_, tekuk, jempol)
def campur(a, b, k): return tuple(np.array(a, float) * (1 - k) + np.array(b, float) * k)
def ruangan(o, p): return o.rig.matrix_world.inverted() @ V3(p)
def taruh(o, x, y, z, hadap): o.rig.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(np.radians(hadap), 4, "Z"); bpy.context.view_layer.update()

def pose_lumba(o, ph, dongak=-20., lambai=0., t=0., sisi="R"):
    """Meluncur dengan tendangan lumba-lumba, dua tangan ke depan. lambai 0..1 = satu tangan melambai ke arah renang."""
    o.nol(); s1 = lambda g: np.sin(TAU * ph - g); o.putar("root", x=5 * s1(0)); bpy.context.view_layer.update(); o.putar("spine03", x=-8 * s1(.7)); bpy.context.view_layer.update()
    for s_, q in (("L", 1), ("R", -1)): o.putar(f"upperleg01.{s_}", x=-3 + 13 * s1(1.7), y=q * 7); bpy.context.view_layer.update(); o.putar(f"lowerleg01.{s_}", x=12 + 13 * s1(2.6)); bpy.context.view_layer.update(); o.putar(f"foot.{s_}", x=62 + 10 * s1(3.2), z=-q * 6); bpy.context.view_layer.update()
    for n in ("neck01", "neck02", "neck03"): o.putar(n, x=dongak * .2); bpy.context.view_layer.update()
    o.putar("head", x=dongak * .4, z=6 * lambai * np.sin(t * 5)); bpy.context.view_layer.update()
    for s_, q in (("L", 1), ("R", -1)):
        k = lambai if s_ == sisi else lambai * .0; o.putar(f"clavicle.{s_}", y=-q * 14 * (1 - k)); bpy.context.view_layer.update(); A = o.rig.pose.bones[f"upperarm01.{s_}"].matrix.translation.copy(); goyang = np.sin(t * TAU * 1.07 * 2)
        ln = s_ != sisi; k = lambai; tj = (q * .34, -.26, .12) if ln else (q * (.27 + .06 * goyang), .15, .30); W = A + V3(campur((-q * .10, -.05, .50), tj, k)); tangan(o, s_, W, campur((-q * .02, .0, .2), (q * .1, -.05, .15) if ln else (q * .10 * goyang, .2, .03), k), campur((0, -1, 0), (0, -1, 0) if ln else (0, 0, 1), k), (q * .7, -.1, -.1), (6, 6, 8, 10), 6)

# ---------------- butir air ----------------
def tetes(D, P0, V0, lahir, R, tau, F, lentur=2.6, lantai=0.):
    """Butir air yang terbang (gravitasi), memakai waktu gerak tau(t) sehingga bisa dibekukan."""
    m = bpy.data.materials.get("tetes")
    if not m: m = bpy.data.materials.new("tetes"); n = N(m); lw = n("LayerWeight", .42).outputs[1]; nr = n("NewGeometry").outputs["Normal"]; kil = n("VectorMath", nr, tuple(V3((-.35, -.62, .70)).normalized()), operation="DOT_PRODUCT").outputs[1]; bw = n("SeparateXYZ", nr).outputs[2]; w_ = n.mix(n.mt("MINIMUM", n.mt("MAXIMUM", n.mt("MULTIPLY", n.mt("SUBTRACT", kil, .80), 9.), 0.), 1.), n.mix(n.mt("MAXIMUM", n.mt("MULTIPLY", bw, -.8), 0.), n.ramp(lw, (.0, (.30, .70, .86)), (.45, (.50, .85, .96)), (.85, (.93, 1., 1.))), (.80, .97, 1.)), (1.25, 1.25, 1.2)); n.keluar(n("Emission", w_, 1.).outputs[0]); m["air"] = 1
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1); me = bpy.context.object.data; bpy.data.objects.remove(bpy.context.object); me.materials.append(m); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons)); g = np.array([0, 0, -9.8]); ta = np.array([tau(f / FPS) for f in F])
    for p0, v0, tb, r in zip(np.asarray(P0, float), np.asarray(V0, float), lahir, R):
        u = ta - tb; X = p0 + v0 * u[:, None] + .5 * g * u[:, None] ** 2; ada = (u > 0) & (X[:, 2] > lantai)
        if not ada.any(): continue
        o = bpy.data.objects.new("tetes", me); sc.collection.objects.link(o); o.visible_shadow = False; o.rotation_mode = "QUATERNION"; vm = v0 + g * max(0, np.median(u[ada])); o.rotation_quaternion = V3(vm).to_track_quat("Z", "Y"); L = 1 + (lentur - 1) * min(1, np.linalg.norm(vm) / 3); lama = None
        for i, f in enumerate(F):
            a = (bool(ada[i]), tuple(np.round(X[i], 4)))
            if a == lama: continue
            lama = a; s_ = r * min(1, u[i] / .05) if ada[i] else 0.; o.location = X[i] if ada[i] else p0; o.scale = (s_, s_, s_ * L); o.keyframe_insert("location", frame=f); o.keyframe_insert("scale", frame=f)
def semburan(rng, n, asal, arah, sebar, t0, t1, r0, r1, sebar_asal=.05, laju=(.55, 1.25)):
    asal, arah = np.array(asal, float), np.array(arah, float); P = asal + rng.normal(0, sebar_asal, (n, 3)) * [1, 1, .4]; V = arah * rng.uniform(*laju, (n, 1)) + rng.normal(0, 1, (n, 3)) * np.array(sebar); return P, V, rng.uniform(t0, t1, n), r0 + (r1 - r0) * rng.random(n) ** 3.2

# ---------------- adegan ----------------
class Adegan: dahi = False; LAMA = 5.625; awal = lambda s, *a: None
class Duet(Adegan):
    """Dua-duanya meluncur, berputar saling melilit, lalu melambai ke kamera."""
    CX = 1.6
    def awal(s, D, h, u, F):
        r = np.random.default_rng(2); m = bpy.data.materials.new("gelembung"); n = N(m); lw = n("LayerWeight", .35).outputs[1]; n.keluar(n("MixShader", n.mt("ADD", .12, n.mt("MULTIPLY", lw, .85)), n("BsdfTransparent").outputs[0], n("Emission", (.80, 1., 1., 1.), 1.05).outputs[0]).outputs[0]); m["air"] = 1
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1); me = bpy.context.object.data; bpy.data.objects.remove(bpy.context.object); me.materials.append(m); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        for i in range(900):         # jejak gelembung melilit dari kaki dan tangan
            t0 = -1. + 6.8 * r.random(); w = i % 2; hid = r.uniform(.7, 1.5); f0, f1 = int(t0 * FPS), int((t0 + hid) * FPS); a = r.random(6)
            if f1 < F[0] or f0 > F[-1]: continue
            x, y, z, rol = s.letak(t0, w); L = (.15 if a[5] < .62 else 2.12) + .35 * a[0]; P0 = np.array([x + .16 * (a[1] - .5), y + L, z + .16 * (a[2] - .5)]); R = .003 + .014 * a[3] ** 4; o = bpy.data.objects.new("g", me); sc.collection.objects.link(o); o.visible_shadow = False
            for k in range(4): q = k / 3; o.location = (P0[0] + .04 * np.sin(8 * q + 6 * a[4]), P0[1] + (.10 if L < 1 else .55) * (s.letak(t0 + hid * q, w)[1] - y), min(-R - .004, P0[2] + (.12 + R * 14) * hid * q)); o.keyframe_insert("location", frame=f0 + q * (f1 - f0))
            for f, z_ in ((f0 - 1, 0), (f0 + 1, 1), (f1 - 3, 1), (f1, 0)): o.scale = (R * z_,) * 3; o.keyframe_insert("scale", frame=f)
        berkas(D)
    def letak(s, t, w):      # w 0 = Uka, 1 = Hariri
        g = ss(1.1, 3.6, t); th = np.pi * (-.5 + 2.5 * g) + np.pi * w; r = .30 + .05 * ss(3.4, 4.2, t); maju = 4.6 + 1.05 * t - .35 * max(0, t - 3.8); return s.CX + r * np.cos(th), maju + (.22 if w else 0) * (1 - ss(2.6, 3.8, t)), -.64 + .23 * np.sin(th) + .05 * np.sin(TAU * 1.07 * t + w), 360 * g
    def gerak(s, D, h, u, t):
        sc["waktu"] = t; k = float(ss(3.75, 4.3, t))
        for w, o in enumerate((u, h)):
            x, y, z, rol = s.letak(t, w); o.rig.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(np.radians(-rol), 4, "Y") @ Matrix(((-1, 0, 0, 0), (0, 0, 1, 0), (0, 1, 0, 0), (0, 0, 0, 1))); bpy.context.view_layer.update(); pose_lumba(o, 1.07 * t + .06 * w, dongak=-46 - 28 * k, lambai=k, t=t, sisi="R")
            o.ekspresi(None, senyum=.6 + .3 * k, buka=.10 * k, alis_naik=.3 * k)
    def kamera(s, t):
        y = s.letak(t, 0)[1] + 1.62; K = getattr(s, "K", None) or lintas([(0, (-1.42, .80, -.66), (0, -.36, -.62), 15, 5), (.7, (-1.28, .98, -.68), (0, -.30, -.62), 15, 9), (1.5, (-.88, 1.20, -.68), (0, -.22, -.62), 15, 0), (2.4, (-.15, 1.34, -.62), (0, -.12, -.62), 16, -26), (3.3, (.55, 1.36, -.60), (.0, -.05, -.62), 16.5, 12), (4.1, (.12, 1.60, -.66), (.07, 0, -.60), 17, 0), (5.1, (.07, 1.52, -.64), (.07, 0, -.57), 17.3, 0), (5.7, (.07, 1.05, -.62), (.07, 0, -.57), 17.3, 0)]); s.K = K; q = K(t); return V3((s.CX + q[0], y + q[1], q[2])), V3((s.CX + q[3], y + q[4], q[5])), q[6], 1.7, 16., q[7]
DADA = [(0., (-.09, -.05, .50), (-.02, .0, .2), (0, -1, 0)), (.20, (.26, -.07, .40), (.10, -.03, .17), (.45, -.5, -.75)), (.38, (.35, -.22, .16), (.10, -.12, .12), (.1, -.35, -1)), (.52, (.10, -.27, .10), (-.13, -.05, .13), (-.7, -.1, -.7)), (.63, (-.05, -.20, .16), (-.05, .02, .19), (-.5, -.8, -.1)), (.80, (-.08, -.10, .38), (-.02, .0, .2), (0, -1, 0))]
def pose_dada(o, ph, dongak=-46.):
    """Gaya dada di dalam air: kedua tangan membuka, merapat di dada, lalu meluncur ke depan. Satu kayuhan per ph."""
    from scipy.interpolate import CubicSpline
    if not hasattr(pose_dada, "f"): t = [k[0] for k in DADA] + [1.]; pose_dada.f = [CubicSpline(t, [k[j] for k in DADA] + [DADA[0][j]], bc_type="periodic") for j in (1, 2, 3)]
    f = ph % 1; pose_lumba(o, 2 * ph + .15, dongak=dongak - 8 * np.exp(-((f - .55) / .14) ** 2)); W_, jr, tl = (g(f) for g in pose_dada.f)
    for s_, q in (("L", 1), ("R", -1)):
        m = np.array([q, 1, 1]); o.putar(f"clavicle.{s_}", y=-q * 12 * abs(np.cos(np.pi * f)) ** 2); bpy.context.view_layer.update(); A = o.rig.pose.bones[f"upperarm01.{s_}"].matrix.translation.copy(); tangan(o, s_, A + V3(W_ * m), jr * m, tl * m, (q * .8, .10, -.25), (7, 7, 9, 11), 7)
class Selam(Duet):
    """Uka sendiri, seluruh badan tetap di bawah permukaan (lengan yang keluar dari air tampak putus dari bawah), berenang mendekat sambil tersenyum."""
    CX = .40; LAMA = 3.34
    def letak(s, t, w): return s.CX + (-.30, .32, 0.)[w], 4.5 + 1.0 * t, -.60 + .025 * np.sin(TAU * (t / 1.35 + .5)), 0.          # w 0/1 = jalur gelembung di kiri/kanan, 2 = badan
    def gerak(s, D, h, u, t):
        sc["waktu"] = t; x, y, z, _ = s.letak(t, 2); k = float(ss(1.6, 2.6, t)); u.rig.matrix_world = Matrix.Translation((x, y, z)) @ Matrix(((-1, 0, 0, 0), (0, 0, 1, 0), (0, 1, 0, 0), (0, 0, 0, 1))); h.rig.matrix_world = Matrix.Translation((0, -40, -9)); bpy.context.view_layer.update()
        pose_dada(u, t / 1.35 + .75, dongak=-44 - 26 * k); u.ekspresi(None, senyum=.5 + .4 * k, buka=.10 * k, alis_naik=.3 * k)
    def kamera(s, t):
        y = s.letak(t, 2)[1] + 1.55; K = getattr(s, "K", None) or lintas([(0, (1.42, -.05, -.60), (0, -.30, -.60), 15.5, -6), (.8, (1.40, .35, -.62), (0, -.18, -.60), 15.5, -3), (1.6, (1.12, .92, -.63), (0, -.06, -.60), 16, 3), (2.4, (.42, 1.28, -.62), (0, .0, -.58), 17, 4), (3.4, (.04, 1.10, -.60), (0, .0, -.57), 17.3, 0)]); s.K = K; q = K(t); return V3((s.CX + q[0], y + q[1], q[2])), V3((s.CX + q[3], y + q[4], q[5])), q[6], 1.5, 16., q[7]
class Ciprat(Adegan):
    """Uka menciprat, waktu berhenti di udara, kamera mengitari; lalu airnya kena."""
    dahi = True; tau = staticmethod(waktu_lambat([(.90, 4.18, .03)])); U = (-.44, 2.92, -.80, 68); Hh = (.50, 2.98, -.885, -66)
    def awal(s, D, h, u, F):
        r = np.random.default_rng(7); A = [semburan(r, 520, (-.02, 2.84, .05), (1.25, .10, 3.15), (.42, .34, .55), .56, .84, .0018, .0085), semburan(r, 60, (.0, 2.85, .06), (1.35, .10, 3.0), (.22, .18, .30), .58, .80, .005, .0135), semburan(r, 130, (.05, 2.80, .02), (.2, -.3, 1.9), (.8, .7, .7), .52, .86, .0015, .006), semburan(r, 210, (.36, 2.84, .66), (-1.1, -1.1, .8), (1.3, 1.1, 1.0), .97, 1.10, .002, .010, .07)]
        A.append(semburan(r, 260, (.06, 2.82, .04), (-1.35, .05, 2.9), (.40, .30, .5), 1.80, 2.02, .0018, .0085)); P, V, L, R = (np.concatenate([a[i] for a in A]) for i in range(4)); tetes(D, P, V, L, R, s.tau, F)
    def gerak(s, D, h, u, t):
        q = s.tau(t); sc["waktu"] = q; sc["ux"], sc["uy"], sc["buih"] = .02, 2.82, .30 + .45 * float(ss(.5, .8, q)); taruh(u, *s.U); taruh(h, *s.Hh)
        # Uka: ayun dua tangan dari samping, lewat air, ke atas
        W = .80; K = getattr(s, "Ku", None) or lintas([(0, (.30, .16, W + .10)), (.30, (.31, .20, W + .02)), (.52, (.24, -.18, W - .10)), (.70, (.17, -.46, W + .10)), (.92, (.15, -.50, W + .46)), (1.35, (.19, -.42, W + .42)), (1.75, (.36, -.06, W + .80)), (2.05, (.33, -.10, W + .70)), (2.45, (.36, -.06, W + .82))]); s.Ku = K; a = K(q); e = ss(.5, .85, q); u.nol(); u.putar("spine03", x=4 + 9 * np.sin(np.pi * ss(.2, 1.1, q))); u.putar("head", x=-4 + 5 * np.sin(q * 6), z=6 * np.sin(q * 5)); bpy.context.view_layer.update()
        for s_, d in (("L", 1), ("R", -1)): tangan(u, s_, (d * a[0], a[1], a[2]), campur((d * .02, -.12, -.12), (0, -.10, .2), e), campur((0, -1, .2), (0, -.8, .75), e), (d * .5, .5, -.8), (14, 16, 18, 22), 12)
        u.ekspresi(None, tawa=.55 + .45 * ss(.5, .9, q), kedip=.0)
        # Hariri: santai -> kaget menutup muka -> kibas kepala dan tertawa
        W = .885; k = float(ss(.62, .93, q)); l = float(ss(1.45, 1.9, q)); g = np.exp(-max(0, q - 1.15) * 2.6) * (q > 1.15); h.nol(); h.putar("spine03", x=3 - 9 * k * (1 - l)); h.putar("spine01", y=4 * k); h.putar("head", x=-10 * k * (1 - l), z=16 * k * (1 - l) + 26 * g * np.sin((q - 1.15) * 30), y=5 * k); bpy.context.view_layer.update()
        bl = lintas([(1.45, 0.), (1.72, -1.), (1.98, 1.), (2.42, .55)])(q)[0]
        for s_, d in (("L", 1), ("R", -1)):
            Wh = campur((d * .33, -.16, W + .02), (d * (.27 if d > 0 else .24), -.36, W + (.41 if d > 0 else .33)), k * (1 - .75 * l))
            if d < 0 and q > 1.45: Wh = campur(Wh, (-.36, -.02, W - .10) if bl < 0 else (-.05, -.50, W + .34), abs(bl))
            tangan(h, s_, Wh, campur((d * .1, -.2, -.06), (-d * .03, -.04, .2), k * (1 - l)), campur((0, 0, -1), (0, -1, .1), k * (1 - l)), (d * .6, .1, -.9), (20 - 14 * k, 22 - 16 * k, 24 - 16 * k, 28 - 16 * k), 10)
        h.ekspresi(None, tawa=.35 * (1 - k) + .95 * l, buka=.85 * k * (1 - l), kedip=k * (1 - l), meringis=.35 * k * (1 - l), alis_naik=.8 * k * (1 - l) + .4 * ss(.4, .62, q) * (1 - k))
    def kamera(s, t):
        K = getattr(s, "K", None) or lintas([(0, (0, 0, TK), (0, 6, TK + 6 * np.tan(PITCH)), 17.34, 2.9, 22), (.35, (.0, .22, .28), (.0, 4, .75), 18, 2.7, 16), (.94, (-.25, 1.05, .42), (.05, 2.9, .52), 20, 1.9, 8), (1.75, (-1.18, 2.36, .90), (.28, 2.94, .60), 25, 1.55, 2.6), (2.40, (-.62, 2.02, .74), (.42, 2.94, .64), 25, 1.35, 2.6), (2.95, (.12, 1.66, .64), (.02, 2.90, .58), 20, 1.25, 4), (3.45, (.44, 1.86, .70), (-.34, 2.90, .63), 26, 1.3, 2.8), (4.18, (.36, 1.84, .72), (-.36, 2.90, .65), 28, 1.3, 2.8), (4.62, (.05, 1.02, .52), (.03, 2.9, .55), 17.34, 1.9, 9), (5.2, (.03, .98, .52), (.03, 2.9, .56), 17.34, 1.9, 9), (5.7, (.03, 1.12, .52), (.03, 2.9, .56), 17.34, 1.8, 9)]); s.K = K; q = K(t); return V3(q[:3]), V3(q[3:6]), q[6], q[7], q[8]
class Senyum(Adegan):
    """Dari atas: jejak renang menggambar wajah tersenyum, lalu matanya berkedip."""
    LAMA = 7.5; C = np.array([2.2, 9.7]); E_ = 1.25; RM = 2.25
    def jalur(s, t, w):      # titik kepala dan arah; w 0 Uka (kiri), 1 Hariri (kanan, cermin)
        cx, cy, e, r = 0., 0., s.E_, .44; A0 = np.radians(203); A1 = np.radians(270 - 17)
        def p(t):
            if t < 1.75: a = np.pi + TAU * (t - 1.75) / 1.62; return np.array([-e + r * np.cos(a), 1.75 + r * np.sin(a)])
            if t < 2.85: q = (t - 1.75) / 1.10; P0, P1 = np.array([-e - r, 1.75]), s.RM * np.array([np.cos(A0), np.sin(A0)]); V0 = np.array([0, -1.]) * r * TAU / 1.62 * 1.10; V1 = np.array([-np.sin(A0), np.cos(A0)]) * 2.6; h_ = (2*q**3 - 3*q*q + 1, q**3 - 2*q*q + q, -2*q**3 + 3*q*q, q**3 - q*q); return P0*h_[0] + V0*h_[1] + P1*h_[2] + V1*h_[3]
            q = min(1, (t - 2.85) / 1.37); q = q + .18 * np.sin(np.pi * q) * (1 - q); a = A0 + (A1 - A0) * q; return s.RM * np.array([np.cos(a), np.sin(a)])
        a, b = p(t), p(t + .02); d = b - a; d = d / np.linalg.norm(d) if np.linalg.norm(d) > 1e-6 else np.array([-np.sin(A1), np.cos(A1)]); m = np.array([-1 if w else 1, 1]); return s.C + a * m, d * m
    def awal(s, D, h, u, F):
        m = bpy.data.materials.new("buih"); n = N(m); v = n("Value"); d = m.node_tree.driver_add(f'nodes["{v.name}"].outputs[0].default_value').driver; d.type = "AVERAGE"; q = d.variables.new(); q.type = "SINGLE_PROP"; q.targets[0].id_type = "SCENE"; q.targets[0].id = sc; q.targets[0].data_path = '["waktu"]'
        at = {}
        for k in ("lahir", "tepi", "hidup"): a = n("Attribute"); a.attribute_name = k; at[k] = a.outputs[2]
        p = n("NewGeometry").outputs["Position"]; b1 = n("TexNoise", ("Vector", p), ("Scale", 11.), ("Detail", 5.), ("Roughness", .72)).outputs[0]; b2 = n("TexVoronoi", ("Vector", p), ("Scale", 17.)).outputs[0]; um = n.mt("SUBTRACT", v.outputs[0], at["lahir"]); naik = n.mt("MINIMUM", n.mt("MAXIMUM", n.mt("DIVIDE", um, .16), 0.), 1.); mati = n.mt("MINIMUM", n.mt("MAXIMUM", n.mt("DIVIDE", n.mt("SUBTRACT", at["hidup"], um), .55), 0.), 1.)
        a = n.mt("SUBTRACT", n.mt("ADD", n.mt("MULTIPLY", b1, 1.15), n.mt("MULTIPLY", n.mt("SUBTRACT", 1., n.mt("POWER", at["tepi"], 2.4)), .85)), n.mt("ADD", .74, n.mt("MULTIPLY", b2, .22))); a = n.mt("MINIMUM", n.mt("MAXIMUM", n.mt("MULTIPLY", a, 5.5), 0.), .97); a = n.mt("MULTIPLY", a, n.mt("MULTIPLY", naik, mati)); w_ = n.ramp(b1, (.35, (.70, .93, 1.)), (.60, (1., 1., 1.))); n.keluar(n("MixShader", a, n("BsdfTransparent").outputs[0], n("Emission", w_, 1.0).outputs[0]).outputs[0]); m["air"] = 1
        def bentuk(nama, V, Fc, lahir, tepi, hidup, asal=(0, 0)):
            o = jala(nama, [(x - asal[0], y - asal[1], 0) for x, y in V], Fc, m); o.location = (asal[0], asal[1], .008); o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
            for k, x in (("lahir", lahir), ("tepi", tepi), ("hidup", hidup)): q = o.data.attributes.new(k, "FLOAT", "POINT"); q.data.foreach_set("value", np.broadcast_to(np.asarray(x, np.float32), (len(V),)).copy())
            return o
        def pita(nama, T_, P, lebar, hidup): 
            P = np.array(P); d = np.gradient(P, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-9; N_ = np.stack([-d[:, 1], d[:, 0]], 1); sil = np.linspace(-1, 1, 7); lb = np.broadcast_to(lebar, (len(P),)); V = [tuple(P[i] + N_[i] * c * lb[i]) for i in range(len(P)) for c in sil]; return bentuk(nama, V, [(i*7+j, i*7+j+1, (i+1)*7+j+1, (i+1)*7+j) for i in range(len(P)-1) for j in range(6)], np.repeat(T_, 7), np.tile(abs(sil), len(P)), hidup)
        s.mata = []
        for w in (0, 1):
            ce = s.C + np.array([(-1, 1)[w] * s.E_, 1.75]); V, L, T_, Fc = [tuple(ce)], [.3], [0], []; na, nr = 48, 6         # cakram mata, lahir menyapu mengikuti perenang
            for j in range(1, nr + 1):
                for i in range(na): a = TAU * i / na; V.append((ce[0] + .74 * j / nr * np.cos(a), ce[1] + .74 * j / nr * np.sin(a))); b = (a - np.pi) % TAU if w == 0 else (-a) % TAU; L.append(.13 + 1.62 * b / TAU + .10); T_.append(j / nr)
            for i in range(na): Fc.append((0, 1 + i, 1 + (i + 1) % na))
            for j in range(nr - 1):
                for i in range(na): Fc.append((1 + j*na + i, 1 + (j+1)*na + i, 1 + (j+1)*na + (i+1) % na, 1 + j*na + (i+1) % na))
            s.mata.append(bentuk("mata", V, Fc, L, T_, 99., ce)); T2 = np.linspace(1.6, 2.95, 40); pita("jejak", T2, [s.jalur(t, w)[0] - 1.2 * s.jalur(t, w)[1] * .3 for t in T2], .20, .75)
        a = np.radians(np.linspace(198, 342, 90)); T2 = 2.85 + 1.37 * np.clip((np.radians(270) - np.minimum(a, np.radians(540) - a)) / np.radians(67), 0, 1); T2 = 2.85 + 1.37 * (1 - (T2 - 2.85) / 1.37) ** 1. + .10; pita("mulut", T2, [s.C + s.RM * np.array([np.cos(x), np.sin(x)]) for x in a], .40 * np.sqrt(np.clip(1 - np.clip(abs(np.linspace(-1, 1, 90)) - .88, 0, 1) ** 2 / .0144, .01, 1)), 99.)
        s.kaki = []
        for w in (0, 1): V, T_ = [(0, 0)], [0]; [(V.append((.42 * j / 4 * np.cos(TAU * i / 28), .62 * j / 4 * np.sin(TAU * i / 28))), T_.append(j / 4)) for j in range(1, 5) for i in range(28)]; Fc = [(0, 1 + i, 1 + (i + 1) % 28) for i in range(28)] + [(1 + j*28 + i, 1 + (j+1)*28 + i, 1 + (j+1)*28 + (i+1) % 28, 1 + j*28 + (i+1) % 28) for j in range(3) for i in range(28)]; s.kaki.append(bentuk("kaki", V, Fc, -9., T_, 999.))
        r = np.random.default_rng(3); c = (s.C[0], s.C[1] - s.RM, .05); P, V, L, R = semburan(r, 260, c, (0, 0, 4.6), (1.5, 1.5, 1.5), 4.20, 4.32, .008, .040, .12, (.4, 1.35)); tetes(D, P, V, L, R, lambda t: t, F, 1.3)
    def gerak(s, D, h, u, t):
        sc["waktu"] = t; sc["ux"] = -50.; k = float(ss(3.95, 4.22, t)); f = lambda t: 1.75 * t if t < 3.9 else 1.75 * 3.9 + (t - 3.9) * .7
        for w, o in enumerate((u, h)):
            p, d = s.jalur(t, w); hd = np.arctan2(d[1], d[0]) - np.pi / 2; a = p - d * 1.42; o.rig.matrix_world = Matrix.Translation((a[0], a[1], -.005)) @ Matrix.Rotation(hd, 4, "Z") @ Matrix(((-1, 0, 0, 0), (0, 0, 1, 0), (0, 1, 0, 0), (0, 0, 0, 1))); bpy.context.view_layer.update()
            if t < 3.98: pose_renang(o, f(t) + .5 * w, dongak=-24)
            else: pose_lumba(o, f(t) * .9, dongak=-30)
            o.ekspresi(None, senyum=.8); q = s.kaki[w]; q.location = (*(a + d * .10), .010); q.rotation_euler = (0, 0, hd); q.scale = (.8 - .79 * k, .8 - .79 * k, 1); q.keyframe_insert("location", frame=s.f); q.keyframe_insert("rotation_euler", frame=s.f); q.keyframe_insert("scale", frame=s.f)
        kd = max(np.exp(-((t - 5.16) / .085) ** 4), np.exp(-((t - 5.625) / .085) ** 4)); q = s.mata[1]; q.scale = (1 + .12 * kd, 1 - .86 * kd, 1); q.keyframe_insert("scale", frame=s.f)
    def kamera(s, t):
        cx, cy = s.C; y0 = cy - s.RM; K = getattr(s, "K", None) or lintas([(0, (cx, cy + 1.45, 6.7), 74., 17.34), (.9, (cx, cy + 1.25, 6.9), 46., 17.34), (2.3, (cx, cy + .35, 7.5), 10., 17.34), (3.3, (cx, cy, 7.7), 0., 17.34), (4.3, (cx, cy, 7.8), 0., 17.34), (6.45, (cx, cy + .02, 7.5), -3., 17.34), (7.0, (cx, y0 + .7, 3.8), -24., 17.34), (7.5, (cx, y0 + .05, .75), -62., 17.34)]); s.K = K; q = K(t); return V3(q[:3]), None, q[4], 9., 22., q[3] + 5. * np.sin(np.pi * t / .46875) * ss(4.25, 4.7, t) * (1 - ss(6.2, 6.6, t))
class Tos(Adegan):
    """Tos: percikan melingkar dibekukan, lalu berdua melambai ke kamera."""
    dahi = True; tau = staticmethod(waktu_lambat([(.955, 2.70, .035)])); T = V3((.10, 2.84, .835))
    def awal(s, D, h, u, F):
        r = np.random.default_rng(5); n = 460; a = r.uniform(0, TAU, n); el = r.normal(0, .30, n); v = r.uniform(.7, 3.4, (n, 1)) ; d = np.stack([np.sin(el) * .9, np.cos(a) * np.cos(el), np.sin(a) * np.cos(el)], 1); P = np.array(s.T) + d * .035; tetes(D, P, d * v + [0, 0, .5], np.full(n, .90), .0016 + .0075 * r.random(n) ** 3, s.tau, F, 3.)
        A = semburan(r, 150, (.13, 2.62, .02), (0, -.1, 1.9), (.7, .5, .6), .62, .86, .002, .008, .22); tetes(D, *A, s.tau, F)
    def gerak(s, D, h, u, t):
        q = s.tau(t); sc["waktu"] = q; sc["ux"], sc["uy"], sc["buih"] = .13, 2.75, .45; b = float(ss(1.35, 2.0, q)); lam = float(ss(1.55, 2.1, q)); jg = b * .5; lompat = .03 * abs(np.sin(np.pi * t / .46875)) * b; ayun = .022 * np.sin(np.pi * t / .46875) * b; taruh(h, -.235 - .085 * b + ayun, 2.70, -.885 + lompat, 52 - 48 * b); taruh(u, .425 + .145 * b + ayun, 2.68, -.80 + lompat, -52 + 46 * b); pukul = lintas([(0, 0.), (.45, -.22), (.90, 1.), (1.25, .92), (1.75, 0.)])(q)[0]
        for o, s_, W0, ph in ((h, "L", .885, 0.), (u, "R", .80, 1.2)):
            d = 1 if s_ == "L" else -1; l_ = "R" if s_ == "L" else "L"; o.nol(); o.putar("spine03", x=3 + 5 * pukul * (1 - b)); o.putar("head", x=-6 * pukul * (1 - b) + 2, z=5 * np.sin(q * 4 + ph) * b, y=7 * np.sin(q * TAU * 1.07 + ph) * b); o.putar(f"clavicle.{s_}", y=-d * 10 * max(0, pukul)); bpy.context.view_layer.update()
            siap = (d * .38, .02, W0 + .44); kena = ruangan(o, V3(s.T) + V3((.022 if o is u else -.022, 0, -.095))); g = np.sin(q * TAU * 2.13 + ph); lb = (d * (.34 + .07 * g), -.20, W0 + .55); Wt = campur(siap, kena, pukul) if q < 1.3 else campur(campur(siap, kena, pukul), lb, lam); ar = o.rig.matrix_world.inverted().to_3x3() @ V3((1 if o is h else -1, 0, 0)); tangan(o, s_, Wt, campur((0, 0, .2), (d * .06 * g, 0, .2), lam), campur(tuple(ar), (0, -1, 0), lam), (d * .5, .1, -.9), (7, 5, 6, 9), 8)
            tangan(o, l_, campur((-d * .34, -.02, W0 + .06), (-d * .26, -.28, W0 + .05), b), (0, -.2, -.03), (0, 0, -1), (-d * .7, .2, -.7), (14, 14, 16, 20), 10); o.ekspresi(None, tawa=float(.45 + .55 * ss(.7, .95, q) - .25 * b), senyum=float(.3 * b), kedip=float(max(np.exp(-((q - 1.9) / .05) ** 2), np.exp(-((q - 3.1 - ph * .3) / .05) ** 2))))
    def kamera(s, t):
        T_ = s.T; K = getattr(s, "K", None) or lintas([(0, (-.50, 1.05, .60), (.13, 2.7, .60), 18.5, 1.7, 8), (.62, (-.25, 1.28, .62), (.13, 2.7, .66), 18.5, 1.5, 6), (.955, (.02, 1.46, .64), (.10, 2.68, .68), 18.5, 1.22, 5), (1.6, (-.40, 1.58, .62), (.10, 2.68, .71), 18.5, 1.2, 4), (2.65, (.58, 1.52, .72), (.10, 2.68, .70), 18.5, 1.2, 4), (3.15, (.38, 1.10, .60), (.12, 2.75, .62), 18.5, 1.6, 9), (4.0, (.02, .30, .32), (.10, 2.9, .58), 17.6, 2.5, 16), (5.7, (0, .10, .28), (.08, 2.9, .56), 17.34, 2.7, 18)]); s.K = K; q = K(t); return V3(q[:3]), V3(q[3:6]), q[6], q[7], q[8]

def susun2(A, D, h, u, dari, sampai):
    F = list(range(dari - 1, sampai + 2)); vis = [o for x in (h, u) for o in x.koleksi.objects if o.type != "ARMATURE"]; A.awal(D, h, u, F); lama = {}; c = D["kamera"]; c.rotation_mode = "QUATERNION"; c.data.dof.use_dof = True
    for o in vis: o.hide_viewport = True
    for o in (h, u): o.rig.rotation_mode = "QUATERNION"
    for f in F:
        A.f = f; A.gerak(D, h, u, f / FPS); [sc.keyframe_insert(f'["{k}"]', frame=f) for k in ("waktu", "ux", "uy", "buih")]
        for o in (h, u):
            for p in o.rig.pose.bones:
                q = p.rotation_quaternion.copy(); a = lama.get((o.nama, p.name))
                if a and a.dot(q) < 0: q.negate(); p.rotation_quaternion = q
                if a is None or (a - q).magnitude > 1e-6: p.keyframe_insert("rotation_quaternion", frame=f)
                lama[(o.nama, p.name)] = q
            q = o.rig.rotation_quaternion.copy(); a = lama.get(o.nama); a and a.dot(q) < 0 and q.negate(); o.rig.rotation_quaternion = q; lama[o.nama] = q; o.rig.keyframe_insert("location", frame=f); o.rig.keyframe_insert("rotation_quaternion", frame=f)
            for m in o.koleksi.objects:
                if m.type == "MESH" and m.data.shape_keys:
                    for kb in m.data.shape_keys.key_blocks[1:]:
                        a = lama.get((m.name, kb.name))
                        if a is None or abs(a - kb.value) > 1e-4: kb.keyframe_insert("value", frame=f); lama[(m.name, kb.name)] = kb.value
        k = A.kamera(f / FPS); c.location = k[0]; r_ = (k[1] - k[0]).to_track_quat("-Z", "Y") @ Matrix.Rotation(np.radians(float(k[5]) if len(k) > 5 else 0.), 3, "Z").to_quaternion() if k[1] is not None else Matrix.Rotation(np.radians(k[5]), 3, "Z").to_quaternion(); a = lama.get("kam"); a and a.dot(r_) < 0 and r_.negate(); lama["kam"] = r_.copy(); c.rotation_quaternion = r_; c.data.lens = float(k[2]); d = c.data.dof; d.focus_distance = float(k[3]); d.aperture_fstop = float(k[4])
        c.keyframe_insert("location", frame=f); c.keyframe_insert("rotation_quaternion", frame=f); c.data.keyframe_insert("lens", frame=f); d.keyframe_insert("focus_distance", frame=f); d.keyframe_insert("aperture_fstop", frame=f)
    for o in vis: o.hide_viewport = False

if __name__ == "__main__":
    keluar, pelat, nama, mode, *a = sys.argv[1:]; a = [int(v) for v in a]; x, y, spp = (int(v) for v in os.environ.get("UKURAN", "270,480,6").split(",")); siapkan(sc, x, y, spp); D = bangun(sc, pelat); A = {"duet": Duet, "ciprat": Ciprat, "senyum": Senyum, "tos": Tos, "selam": Selam}[nama](); h, u = hariri(), uka(); kacamata(h, di_dahi=A.dahi); kacamata(u, di_dahi=A.dahi)
    basahi(D["air"], *h.koleksi.objects, *u.koleksi.objects); c = sc.cycles; c.use_adaptive_sampling = True; c.adaptive_threshold = .08; c.adaptive_min_samples = min(4, spp); c.denoising_prefilter = "FAST"; c.denoising_quality = "BALANCED"; daftar = a if mode == "foto" else list(range(a[0], a[1], a[2] if len(a) > 2 else 1)); os.makedirs(keluar, exist_ok=True)
    if mode == "ukur":
        for f in daftar: A.f = f; A.gerak(D, h, u, f / FPS); print(f, [tuple(round(v, 3) for v in (o.rig.matrix_world @ o.rig.pose.bones[b].matrix.translation)) for o, b in ((h, "wrist.R"), (h, "finger3-1.R"), (u, "wrist.L"), (u, "finger3-1.L"), (h, "upperarm01.R"), (u, "upperarm01.L"))])
        sys.exit()
    t = time.time(); susun2(A, D, h, u, min(daftar), max(daftar)); sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = .38; print("susun", round(time.time() - t, 1), flush=True)
    for f in daftar:
        if mode == "video" and os.path.exists(f"{keluar}/{f:04d}.png"): continue          # bisa dilanjutkan
        t = time.time(); sc.frame_set(f); di = D["kamera"].location.z < 0; sc["bawah"] = 1. if di else 0.; D["latar"].hide_render = D["dek"].hide_render = D["pantul"].hide_render = bool(di) or nama == "senyum"; [setattr(o, "hide_render", not di) for o in sc.objects if o.name.split(".")[0] in ("g", "berkas")]; sc.frame_set(f); sc.render.filepath = f"{keluar}/{f:04d}.png"; bpy.ops.render.render(write_still=True); print("gambar", f, round(time.time() - t, 1), flush=True)
