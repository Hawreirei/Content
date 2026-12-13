# Build the Toon 3D host in Blender and export it as a glTF binary.
#   python3.11 -m venv bvenv && bvenv/bin/pip install bpy==5.0.1
#   bvenv/bin/python toon3d-style/tools/blender/host.py -- toon3d-style/template/assets/host.glb
#
# The host is a puppet of smooth rigid parts hung on empties named like the engine's rig
# (body, hip_L/R, shoulder_L/R, elbow_L/R, hand_L/R, neck, eye_L/R, mouth), so poseFigure()
# drives it unchanged. Blender is Z-up with the figure facing -Y; the exporter turns that into
# glTF Y-up facing +Z. Material names (skin, hair, jacket, …) are swapped for toon materials
# by the engine, so the colours here only matter for previews in Blender.
import bpy, bmesh, math, sys
from mathutils import Vector, Matrix

OUT = sys.argv[-1] if sys.argv[-1].endswith('.glb') else '/tmp/host.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
col = bpy.context.scene.collection

MATS = {
    'skin': (0.89, 0.71, 0.59), 'hair': (0.07, 0.065, 0.065), 'jacket': (0.08, 0.075, 0.085), 'gold': (0.85, 0.66, 0.23),
    'trousers': (0.1, 0.09, 0.1), 'shoe': (0.06, 0.05, 0.05), 'songket': (0.43, 0.43, 0.45), 'white': (0.96, 0.94, 0.9),
    'iris': (0.33, 0.2, 0.12), 'fold': (0.3, 0.29, 0.32), 'pupil': (0.06, 0.04, 0.03), 'mouth': (0.48, 0.2, 0.16), 'frame': (0.23, 0.2, 0.18),
}
def mat(name):
    m = bpy.data.materials.get(name)
    if m: return m
    m = bpy.data.materials.new(name)
    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*MATS[name], 1); return m

def empty(name, parent=None, loc=(0, 0, 0)):
    e = bpy.data.objects.new(name, None); col.objects.link(e)
    if parent: e.parent = parent
    e.location = loc; return e

def obj(name, bm, material, parent=None, loc=(0, 0, 0), subsurf=1, smooth=True, bevel=0):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    if smooth:
        for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new(name, me); col.objects.link(o)
    o.data.materials.append(mat(material))
    if parent: o.parent = parent
    o.location = loc
    if bevel:
        b = o.modifiers.new('bevel', 'BEVEL'); b.width = bevel; b.segments = 3
    if subsurf:
        s = o.modifiers.new('subsurf', 'SUBSURF'); s.levels = s.render_levels = subsurf
    return o

# ---------- mesh builders (all return a bmesh in local space) ----------
def ellipsoid(r, c=(0, 0, 0), seg=24, rings=16, f=None):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=1)
    for v in bm.verts:
        p = Vector((v.co.x * r[0], v.co.y * r[1], v.co.z * r[2]))
        if f: p = f(p)
        v.co = p + Vector(c)
    return bm

def resample(profile, n):
    """n points spread evenly along the profile polyline (more rows = room for folds)"""
    L = [0.0]
    for (r0, z0), (r1, z1) in zip(profile, profile[1:]): L.append(L[-1] + math.hypot(r1 - r0, z1 - z0))
    out, j = [], 0
    for i in range(n):
        d = L[-1] * i / (n - 1)
        while j < len(L) - 2 and L[j + 1] < d: j += 1
        u = (d - L[j]) / max(L[j + 1] - L[j], 1e-9); (r0, z0), (r1, z1) = profile[j], profile[j + 1]
        out.append((r0 + (r1 - r0) * u, z0 + (z1 - z0) * u))
    return out

def crease(x, k=0.6):
    """fold profile from a phase: |sin|^k has sharp valleys (crisp crease lines) and soft ridges; mean ≈ 0"""
    return abs(math.sin(x)) ** k - 0.55

def lathe(profile, seg=40, sy=1.0, cap_top=True, cap_bottom=True, uv=False, gap=0.0, rows=None, disp=None):
    """profile: [(radius, z)] bottom→top; ellipse squashed by sy along y; gap (rad) leaves the front open.
    rows: resample the profile to this many rows; disp(a, z) → radial offset (cloth folds)."""
    if rows: profile = resample(profile, rows)
    bm = bmesh.new(); rows = []
    a0, a1 = -math.pi / 2 + gap, 3 * math.pi / 2 - gap          # front = -y = angle -pi/2
    n = seg if gap == 0 else seg + 1
    for r, z in profile:
        row = []
        for i in range(n):
            a = a0 + (a1 - a0) * i / seg
            rr = r + (disp(a, z) if disp else 0.0)
            row.append(bm.verts.new((rr * math.cos(a), rr * sy * math.sin(a), z)))
        rows.append(row)
    uvl = bm.loops.layers.uv.new() if uv else None
    closed = gap == 0
    for j in range(len(rows) - 1):
        for i in range(seg if closed else n - 1):
            k = (i + 1) % n
            f = bm.faces.new((rows[j][i], rows[j][k], rows[j + 1][k], rows[j + 1][i]))
            if uv:
                us = [i / seg, (i + 1) / seg, (i + 1) / seg, i / seg]; vs = [j, j, j + 1, j + 1]
                for l, u, v in zip(f.loops, us, vs): l[uvl].uv = (u * 3, v / (len(rows) - 1))
    if closed:
        if cap_bottom: bm.faces.new(list(reversed(rows[0])))
        if cap_top: bm.faces.new(rows[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm

def tube(pts, radii, seg=10, caps=True, closed=False):
    """sweep a circle along a polyline; radii: number or per-point list"""
    pts = [Vector(p) for p in pts]; n = len(pts)
    if not isinstance(radii, (list, tuple)): radii = [radii] * n
    bm = bmesh.new(); rings = []
    prev_nrm = None
    for i, p in enumerate(pts):
        if closed: t = (pts[(i + 1) % n] - pts[i - 1])
        else: t = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)])
        t.normalize()
        if prev_nrm is None:
            up = Vector((0, 0, 1)) if abs(t.z) < 0.9 else Vector((1, 0, 0))
            nrm = t.cross(up).normalized()
        else:
            nrm = (prev_nrm - t * prev_nrm.dot(t)).normalized()      # parallel transport
        prev_nrm = nrm; b = t.cross(nrm)
        rings.append([bm.verts.new(p + radii[i] * (math.cos(2 * math.pi * k / seg) * nrm + math.sin(2 * math.pi * k / seg) * b)) for k in range(seg)])
    m = n if closed else n - 1
    for i in range(m):
        A, B = rings[i], rings[(i + 1) % n]
        for k in range(seg): bm.faces.new((A[k], A[(k + 1) % seg], B[(k + 1) % seg], B[k]))
    if caps and not closed:
        for ring, end in ((rings[0], pts[0]), (rings[-1], pts[-1])):
            c = bm.verts.new(end)
            for k in range(seg): bm.faces.new((ring[k], ring[(k + 1) % seg], c))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return bm

def rbox(size, c=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2])) + Vector(c)
    return bm

def arc(c, rx, rz, a0, a1, n=12, y=0.0):
    return [(c[0] + rx * math.cos(a0 + (a1 - a0) * i / (n - 1)), c[1] + y, c[2] + rz * math.sin(a0 + (a1 - a0) * i / (n - 1))) for i in range(n)]

def smooth(a, b, x):
    u = max(0.0, min(1.0, (x - a) / (b - a))); return u * u * (3 - 2 * u)

# ---------- proportions ----------
HAND = 1.2                             # hand size: caricature hands read bigger than real ones
H_NECK = 1.36
HEAD_C = Vector((0, 0, 0.212))          # head centre, relative to the neck pivot
HR = (0.2, 0.18, 0.19)                # head radii (x, y, z)
def head_shape(p):
    # widen the cheeks, soften the jaw into a round chin, flatten the back a touch
    z = p.z / HR[2]
    if z < 0.1:
        w = 1 + 0.11 * smooth(-0.95, -0.2, z) * (1 - smooth(-0.2, 0.15, z))
        p.x *= w; p.y *= 1 + 0.03 * (1 - smooth(-1, 0.1, z))
    if p.y > 0: p.y *= 0.94
    return p
def face_y(x, z):
    """y of the face surface (front, -y) at local head coords x, z (relative to head centre)"""
    u = 1 - (x / HR[0]) ** 2 - (z / HR[2]) ** 2
    return -HR[1] * math.sqrt(max(u, 0.0))

# ---------- cloth folds (radial offsets on lathe surfaces; a = angle, front = -pi/2) ----------
def jacket_fold(a, z):
    front = max(0.0, -math.sin(a)); x = 0.25 * math.cos(a)
    drape = 0.014 * smooth(0.95, 0.6, z) * crease(3.5 * a + 0.6 * math.sin(2 * a) + 0.4)           # hem drape
    waist = 0.006 * abs(math.cos(a)) ** 2 * math.exp(-((z - 0.9) / 0.06) ** 2) * crease(z * 95 + 3 * a)  # side wrinkles
    pull = 0.0
    for sd in (-1, 1):                                                                          # armpit pull lines
        u, v = x - sd * 0.2, z - 1.12
        w = (u - sd * v) * 0.707
        pull += 0.009 * front * math.exp(-(u * u + v * v) / 0.008) * crease(w * 70)
    return drape + waist + pull
def sarong_fold(a, z):
    pleat = 0.009 * crease(4.5 * a + 0.5 * math.sin(3 * a)) * (0.4 + 0.6 * smooth(0.66, 0.42, z))
    lap = 0.009 * math.exp(-((a - (-math.pi / 2 + 0.45)) / 0.06) ** 2)                         # front overlap edge
    return pleat + lap
def upper_fold(a, z): return 0.009 * smooth(-0.19, -0.3, z) * crease((z + 0.012 * math.cos(a)) * 120)
def fore_fold(a, z): return 0.008 * (smooth(-0.07, 0.0, z) + smooth(-0.16, -0.225, z)) * crease((z + 0.01 * math.sin(2 * a)) * 130)
def trouser_fold(a, z): return 0.007 * smooth(-0.38, -0.52, z) * crease(z * 150 + 1.5 * math.cos(a))

# ---------- rig ----------
root = empty('host')
body = empty('body', root)
neck = empty('neck', body, (0, 0, H_NECK))

# legs: hip pivots, trousers, shoes
for side, sx in (('L', 1), ('R', -1)):
    hip = empty('hip_' + side, body, (sx * 0.1, 0, 0.6))
    obj('leg_' + side, lathe([(0.07, -0.53), (0.073, -0.3), (0.079, -0.05), (0.08, 0.02)], seg=32, rows=40, disp=trouser_fold), 'trousers', hip, subsurf=1)
    obj('shoe_' + side, rbox((0.115, 0.25, 0.085), (0, -0.045, -0.555)), 'shoe', hip, subsurf=2, bevel=0.02)
    obj('sole_' + side, rbox((0.12, 0.255, 0.02), (0, -0.045, -0.59)), 'gold', hip, subsurf=1, bevel=0.006)

# sarong (songket, UV mapped), jacket (beskap), collar, placket, buttons, brooch
obj('sarong', lathe([(0.268, 0.4), (0.262, 0.47), (0.25, 0.58), (0.236, 0.68)], seg=120, sy=0.8, uv=True, cap_top=False, rows=24, disp=sarong_fold), 'songket', body, subsurf=1)
JPROF = [(0.272, 0.585), (0.268, 0.62), (0.25, 0.74), (0.242, 0.88), (0.248, 1.02), (0.255, 1.13), (0.248, 1.2), (0.215, 1.265), (0.16, 1.31), (0.1, 1.345)]
SY = 0.74
obj('jacket', lathe(JPROF, seg=120, sy=SY, rows=80, disp=jacket_fold), 'jacket', body, subsurf=1)
def jr(z):  # jacket radius at height z
    for (r0, z0), (r1, z1) in zip(JPROF, JPROF[1:]):
        if z0 <= z <= z1: return r0 + (r1 - r0) * (z - z0) / (z1 - z0)
    return JPROF[-1][0]
def jpt(x, z, out=0.006):  # point on the jacket front at x, z
    r = jr(z); a = math.atan2(-SY * math.sqrt(max(r * r - x * x, 0.0)), x); r += jacket_fold(a, z)
    return (x, -SY * math.sqrt(max(r * r - x * x, 0.0)) - out, z)
def jsurf(a, z, out=0.0025):  # point on the jacket at angle a (front = -pi/2), height z, incl. folds
    r = jr(z) + jacket_fold(a, z) + out; return (r * math.cos(a), r * SY * math.sin(a), z)
def stroke(name, pts, parent, w=0.0032, material='fold'):
    """a drawn fold line: a tube tapered at both ends, lying on the cloth"""
    n = len(pts); radii = [w * (0.35 + 0.65 * math.sin(math.pi * (i + 0.5) / n)) for i in range(n)]
    obj(name, tube(pts, radii, seg=6), material, parent, subsurf=0)
def curve(f, n=9): return [f(i / (n - 1)) for i in range(n)]
collar = lathe([(0.104, 1.325), (0.103, 1.38), (0.099, 1.435)], seg=30, sy=0.92, gap=0.07, cap_top=False, cap_bottom=False)
bmesh.ops.solidify(collar, geom=collar.faces[:], thickness=0.012)
obj('collar', collar, 'jacket', body, subsurf=1)
plk = [jpt(-0.012, 1.3, 0.004), jpt(-0.04, 1.25, 0.004), jpt(-0.065, 1.19), jpt(-0.07, 1.0), jpt(-0.07, 0.8), jpt(-0.068, 0.62)]
obj('placket', tube(plk, 0.0065, seg=8), 'jacket', body, subsurf=0)
for i, z in enumerate((1.24, 1.165, 1.08, 0.995)):
    x = -0.05 - 0.02 * smooth(1.24, 1.16, z)
    obj(f'button{i}', ellipsoid((0.014, 0.008, 0.014), jpt(x, z, 0.008), seg=12, rings=8), 'gold', body, subsurf=0)
for sx in (-1, 1):   # gold piping on the shoulders
    obj(f'piping{sx}', tube([jpt(sx * 0.1, 1.33, -0.02), (sx * 0.17, -0.1, 1.3), (sx * 0.225, -0.06, 1.255)], 0.006, seg=6), 'gold', body, subsurf=0)
bx, bz = 0.105, 1.125; bp = Vector(jpt(bx, bz, 0.012))
obj('brooch', ellipsoid((0.022, 0.01, 0.026), bp, seg=16, rings=10), 'gold', body, subsurf=0)
for k in range(5):
    a = math.radians(-60 + 30 * k); L = 0.026 if k == 2 else 0.021
    petal = ellipsoid((0.0065, 0.005, L / 2), (0, 0, L / 2), seg=10, rings=8)
    bmesh.ops.rotate(petal, verts=petal.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(a, 3, 'Y'))
    obj(f'crown{k}', petal, 'gold', body, loc=bp + Vector((0, -0.002, 0.018)), subsurf=0)
obj('broochdrop', ellipsoid((0.008, 0.006, 0.011), bp + Vector((0, -0.004, -0.03)), seg=10, rings=8), 'gold', body, subsurf=0)
for k, (end, sag) in enumerate(((0.19, 0.05), (0.2, 0.085), (0.17, 0.11))):
    pts = []
    for i in range(14):
        u = i / 13; x = bx + (end - bx) * u; z = bz - 0.01 - sag * math.sin(math.pi * u) - 0.02 * u
        pts.append(jpt(x, z, 0.011))
    obj(f'chain{k}', tube(pts, 0.0035, seg=6), 'gold', body, subsurf=0)

# fold lines on the jacket: armpit pulls, waist wrinkles, hem drape
FRONT = -math.pi / 2
for sd in (-1, 1):
    for k, (z0, ln) in enumerate(((1.17, 0.11), (1.12, 0.13), (1.07, 0.09))):
        a0 = FRONT + sd * 0.95                    # near the armpit, sweeping toward the centre and down
        stroke(f'pull{sd}{k}', curve(lambda u: jsurf(a0 - sd * (0.5 * ln / 0.13) * u, z0 - 0.09 * (ln / 0.13) * u - 0.015 * math.sin(math.pi * u))), body)
    for k, z0 in enumerate((0.93, 0.88)):
        a0 = FRONT + sd * (1.25 + 0.08 * k)
        stroke(f'waist{sd}{k}', curve(lambda u: jsurf(a0 - sd * 0.32 * u, z0 + 0.012 * math.sin(math.pi * u) - 0.01 * u), 7), body, w=0.0026)
for k, (a0, top) in enumerate(((FRONT - 0.75, 0.8), (FRONT - 0.3, 0.76), (FRONT + 0.25, 0.79), (FRONT + 0.62, 0.75), (FRONT + 1.05, 0.78))):
    stroke(f'hem{k}', curve(lambda u: jsurf(a0 + 0.04 * math.sin(2.5 * u), 0.6 + (top - 0.6) * u ** 0.8)), body)

# arms: shoulder cap, sleeve, elbow, forearm, cuff buttons, wrist, hand with fingers
for side, sx in (('L', 1), ('R', -1)):
    S = empty('shoulder_' + side, body, (sx * 0.245, 0, 1.215))
    obj('upper_' + side, lathe([(0.062, -0.31), (0.067, -0.15), (0.072, -0.02), (0.06, 0.04), (0.03, 0.065)], seg=36, rows=40, disp=upper_fold), 'jacket', S, subsurf=1)
    UP = [(0.062, -0.31), (0.067, -0.15), (0.072, -0.02)]
    def sleeve_pt(prof, fold, a, z, out=0.0025):
        r = next(r0 + (r1 - r0) * (z - z0) / (z1 - z0) for (r0, z0), (r1, z1) in zip(prof, prof[1:]) if z0 <= z <= z1) + fold(a, z) + out
        return (r * math.cos(a), r * math.sin(a), z)
    INNER = math.pi / 2 + 0.0                      # elbow crease side (front of the arm, -y is front: a = -pi/2)
    for k, z0 in enumerate((-0.27, -0.24, -0.215)):
        stroke(f'elbowup_{side}{k}', curve(lambda u: sleeve_pt(UP, upper_fold, -math.pi / 2 + (u - 0.5) * 1.6, z0 + 0.012 * math.cos((u - 0.5) * 3)), 7), S, w=0.0026)
    E = empty('elbow_' + side, S, (0, 0, -0.3))
    obj('fore_' + side, lathe([(0.058, -0.265), (0.059, -0.15), (0.062, -0.02), (0.05, 0.03)], seg=36, rows=36, disp=fore_fold), 'jacket', E, subsurf=1)
    FO = [(0.058, -0.265), (0.059, -0.15), (0.062, -0.02)]
    for k, z0 in enumerate((-0.04, -0.17, -0.195)):
        stroke(f'elbowfo_{side}{k}', curve(lambda u: sleeve_pt(FO, fore_fold, -math.pi / 2 + (u - 0.5) * 1.5 + (0.6 if k else 0), z0 - 0.01 * math.cos((u - 0.5) * 3)), 7), E, w=0.0024)
    obj('cuffline_' + side, tube(arc((0, 0, -0.235), 0.0605, 0.0605, 0, 2 * math.pi, 20), 0.004, seg=6, closed=True), 'gold', E, subsurf=0)
    for k, z in enumerate((-0.215, -0.185)):
        obj(f'cuffbtn_{side}{k}', ellipsoid((0.009, 0.006, 0.009), (sx * 0.0, -0.06, z), seg=10, rings=6), 'gold', E, subsurf=0)
    obj('wrist_' + side, lathe([(0.037, -0.3), (0.039, -0.255)], seg=14), 'skin', E, subsurf=1)
    Hn = empty('hand_' + side, E, (0, 0, -0.3))
    Hn.scale = (HAND,) * 3                         # whole hand scaled from the wrist
    inward = -sx
    obj('palm_' + side, rbox((0.047, 0.096, 0.1), (inward * 0.005, 0, -0.046)), 'skin', Hn, subsurf=2, bevel=0.012)
    for k, (y, ln) in enumerate(((-0.034, 0.06), (-0.0115, 0.07), (0.0115, 0.068), (0.034, 0.056))):
        z0 = -0.088
        pts = [(inward * 0.004, y, z0), (inward * 0.006, y, z0 - ln * 0.55), (inward * 0.024, y, z0 - ln * 0.95)]
        obj(f'finger_{side}{k}', tube(pts, [0.0148, 0.0142, 0.0125], seg=8), 'skin', Hn, subsurf=1)
    obj('thumb_' + side, tube([(inward * 0.01, -0.038, -0.024), (inward * 0.022, -0.064, -0.056), (inward * 0.033, -0.074, -0.086)], [0.017, 0.0155, 0.0135], seg=8), 'skin', Hn, subsurf=1)

# neck and head
obj('throat', lathe([(0.072, -0.03), (0.074, 0.06), (0.078, 0.14)], seg=20), 'skin', neck, subsurf=1)
obj('head', ellipsoid(HR, HEAD_C, seg=48, rings=32, f=head_shape), 'skin', neck, subsurf=1)
for sx in (-1, 1):
    ear = ellipsoid((0.028, 0.044, 0.068), (0, 0, 0), seg=16, rings=10)
    bmesh.ops.rotate(ear, verts=ear.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(sx * 0.42, 3, 'Z'))
    obj(f'ear{sx}', ear, 'skin', neck, loc=HEAD_C + Vector((sx * 0.207, 0.012, -0.012)), subsurf=1)
    obj(f'earin{sx}', ellipsoid((0.007, 0.022, 0.036), HEAD_C + Vector((sx * 0.226, 0.0, -0.012)), seg=10, rings=8), 'skin', neck, subsurf=0)
# nose: soft button
nz = -0.045; obj('nose', ellipsoid((0.028, 0.024, 0.03), HEAD_C + Vector((0, face_y(0, nz) - 0.006, nz)), seg=16, rings=10), 'skin', neck, subsurf=1)
# eyes: white, iris, pupil, catch-light, grouped for blinking
EX, EZ = 0.066, 0.012
for side, sx in (('L', 1), ('R', -1)):
    fy = face_y(sx * EX, EZ)
    eg = empty('eye_' + side, neck, HEAD_C + Vector((sx * EX, fy, EZ)))
    obj('white_' + side, ellipsoid((0.036, 0.014, 0.04), (0, 0.003, 0), seg=16, rings=10), 'white', eg, subsurf=0)
    obj('iris_' + side, ellipsoid((0.025, 0.008, 0.028), (sx * -0.003, -0.01, -0.002), seg=16, rings=10), 'iris', eg, subsurf=0)
    obj('pupil_' + side, ellipsoid((0.013, 0.006, 0.015), (sx * -0.003, -0.016, -0.002), seg=12, rings=8), 'pupil', eg, subsurf=0)
    obj('glint_' + side, ellipsoid((0.006, 0.004, 0.006), (sx * -0.003 + 0.008, -0.021, 0.01), seg=8, rings=6), 'white', eg, subsurf=0)
    # brow: short arched stroke
    bz = 0.085
    obj('brow_' + side, tube([(sx * 0.03, face_y(0.03, bz) - 0.014, bz - 0.004), (sx * 0.065, face_y(0.065, bz + 0.01) - 0.014, bz + 0.008), (sx * 0.1, face_y(0.1, bz) - 0.01, bz)], [0.0085, 0.01, 0.007], seg=8), 'hair', neck, loc=HEAD_C, subsurf=1)
    # glasses rim: rounded rectangle in front of the eye
    w, h, rr = 0.054, 0.04, 0.016; pts = []
    gy = fy - 0.028
    for cx, cz, a0 in ((w - rr, h - rr, 0), (-w + rr, h - rr, math.pi / 2), (-w + rr, -h + rr, math.pi), (w - rr, -h + rr, 3 * math.pi / 2)):
        for i in range(5):
            a = a0 + math.pi / 2 * i / 4; pts.append((sx * EX + cx + rr * math.cos(a), gy, EZ + cz + rr * math.sin(a)))
    obj('rim_' + side, tube(pts, 0.0036, seg=6, closed=True), 'frame', neck, loc=HEAD_C, subsurf=0)
    obj('temple_' + side, tube([(sx * (EX + w), gy, EZ + 0.02), (sx * 0.185, -0.09, 0.03), (sx * 0.205, 0.0, 0.03)], 0.0034, seg=6), 'frame', neck, loc=HEAD_C, subsurf=0)
obj('bridge', tube([(-EX + 0.054, face_y(0.012, EZ) - 0.03, EZ + 0.01), (0, face_y(0, EZ) - 0.034, EZ + 0.016), (EX - 0.054, face_y(0.012, EZ) - 0.03, EZ + 0.01)], 0.0034, seg=6), 'frame', neck, loc=HEAD_C, subsurf=0)
# mouth: closed smile (an arc), on its own node so it can open
mz = -0.105
mg = empty('mouth', neck, HEAD_C + Vector((0, face_y(0, mz) - 0.004, mz)))
pts = [(x, face_y(x, mz) - face_y(0, mz) + 0.002, 0.018 * (x / 0.04) ** 2) for x in [-0.042 + 0.084 * i / 10 for i in range(11)]]
obj('lip', tube(pts, [0.005, 0.0055, 0.0062, 0.0065, 0.0066, 0.0066, 0.0066, 0.0065, 0.0062, 0.0055, 0.005], seg=8), 'mouth', mg, subsurf=0)
# open mouth (hidden by the engine until a cheer): a D-shaped hole with a teeth strip and a tongue
mo = empty('mouth_open', mg, (0, 0, 0))
def dshape(p):
    if p.z > 0: p.z *= 0.35                              # flat top edge, round bottom
    return p
obj('mouth_hole', ellipsoid((0.04, 0.012, 0.034), (0, -0.002, 0.004), seg=20, rings=12, f=dshape), 'pupil', mo, subsurf=0)
obj('teeth', ellipsoid((0.03, 0.006, 0.008), (0, -0.01, 0.008), seg=14, rings=8), 'white', mo, subsurf=0)
obj('tongue', ellipsoid((0.022, 0.007, 0.012), (0, -0.009, -0.018), seg=14, rings=8), 'mouth', mo, subsurf=0)

# hair: a shell over the skull with a side-part, plus swept clumps
def hairline(dx, dy):
    fr = -dy / max(math.hypot(dx, dy), 1e-6)            # 1 = front, -1 = back
    return 0.1 * max(fr, 0) + 0.035 + 0.13 * min(fr, 0) + 0.045 * max(0, 1 - abs(fr) * 2.5)
shell = ellipsoid((HR[0] + 0.014, HR[1] + 0.014, HR[2] + 0.012), (0, 0, 0), seg=56, rings=36, f=head_shape)
for v in shell.verts:
    hl = hairline(v.co.x, v.co.y)
    top = smooth(hl, hl + 0.07, v.co.z)
    d = v.co.normalized()
    v.co += d * (-0.03 + 0.036 * smooth(hl - 0.03, hl + 0.004, v.co.z) + 0.042 * top * smooth(0.04, 0.17, v.co.z))
    fr = -v.co.y / max(math.hypot(v.co.x, v.co.y), 1e-6)
    if fr > 0.3 and v.co.z > 0.06:                           # front quiff, swept to the figure's left (+x)
        v.co.z += 0.022 * smooth(0.3, 0.9, fr) * (1 + 0.6 * smooth(-0.1, 0.1, v.co.x))
        v.co.y -= 0.012 * smooth(0.3, 0.9, fr)
    if abs(v.co.x + 0.065) < 0.012 and v.co.z > 0.12:        # the part line
        v.co -= d * 0.012 * (1 - abs(v.co.x + 0.065) / 0.012)
obj('hair', shell, 'hair', neck, loc=HEAD_C, subsurf=2)
# clumps sweeping from the part over the crown to the +x side, and a short fall to the -x side
for k in range(9):
    u = k / 8; z0 = 0.17 - 0.02 * abs(u - 0.4)
    y0 = -0.15 + 0.24 * u
    start = Vector((-0.065, y0, HR[2] * 0.92 + 0.045 - 0.12 * (u - 0.3) ** 2))
    pts = []
    for i in range(6):
        s = i / 5; x = -0.065 + 0.22 * s
        r = math.sqrt(max(1 - (x / (HR[0] + 0.06)) ** 2 - (y0 / (HR[1] + 0.06)) ** 2, 0.05))
        pts.append((x, y0 * (1 - 0.15 * s), (HR[2] + 0.055) * r - 0.01 * s + 0.01 * (1 - u)))
    obj(f'clump{k}', tube(pts, [0.016, 0.02, 0.019, 0.016, 0.011, 0.005], seg=8), 'hair', neck, loc=HEAD_C, subsurf=1)
for k in range(4):
    y0 = -0.12 + 0.07 * k
    pts = [(-0.07, y0, HR[2] + 0.045 - 0.02 * k), (-0.13, y0 * 0.95, HR[2] - 0.01), (-0.17, y0 * 0.9, HR[2] - 0.08)]
    obj(f'fall{k}', tube(pts, [0.016, 0.014, 0.006], seg=8), 'hair', neck, loc=HEAD_C, subsurf=1)

bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_apply=True, export_yup=True,
                          export_materials='EXPORT', export_animations=False)
print('EXPORTED', OUT)
