"""World 4 — Blender (Cycles): cinematic meadow, sky, depth of field.

Run:  <venv>/bin/python blender/scene.py [start] [end] [samples]
Writes frames to out/blender/f_0000.png ...
"""
import math, os, random, sys
import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from timing import W, H, FPS, N, char_state  # noqa: E402

OUT = os.path.join(os.path.dirname(HERE), "out", "blender")
os.makedirs(OUT, exist_ok=True)
start = int(sys.argv[1]) if len(sys.argv) > 1 else 0
end = int(sys.argv[2]) if len(sys.argv) > 2 else N
samples = int(sys.argv[3]) if len(sys.argv) > 3 else 24

random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ---------------------------------------------------------------- render
sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = samples
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 4
sc.cycles.diffuse_bounces = 2
sc.cycles.glossy_bounces = 2
sc.cycles.transmission_bounces = 2
sc.render.resolution_x, sc.render.resolution_y = W, H
sc.render.resolution_percentage = 100
sc.render.fps = FPS
sc.render.use_persistent_data = True
sc.render.image_settings.file_format = "PNG"
sc.view_settings.view_transform = "Standard"
sc.view_settings.look = "Medium High Contrast"
sc.view_settings.exposure = -0.5


def mat(name, color, rough=0.5, sss=0.0, coat=0.0, emit=None, emit_s=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    if sss:
        b.inputs["Subsurface Weight"].default_value = sss
        b.inputs["Subsurface Radius"].default_value = (0.4, 0.15, 0.08)
    if coat:
        b.inputs["Coat Weight"].default_value = coat
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = emit_s
    return m


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


def smooth(obj, levels=2):
    m = obj.modifiers.new("sub", "SUBSURF")
    m.levels = m.render_levels = levels
    for p in obj.data.polygons:
        p.use_smooth = True


# ---------------------------------------------------------------- world sky
world = bpy.data.worlds.new("sky")
sc.world = world
world.use_nodes = True
wn = world.node_tree.nodes
sky = wn.new("ShaderNodeTexSky")
try:
    sky.sky_type = "NISHITA"
except TypeError:
    pass
for attr, val in (("sun_elevation", math.radians(14)), ("sun_rotation", math.radians(200)),
                  ("altitude", 300.0), ("air_density", 1.0), ("dust_density", 1.5)):
    if hasattr(sky, attr):
        setattr(sky, attr, val)
bg = wn["Background"]
bg.inputs["Strength"].default_value = 0.1
world.node_tree.links.new(sky.outputs[0], bg.inputs[0])

sun = bpy.data.lights.new("sun", "SUN")
sun.energy = 2.4
sun.angle = math.radians(3)
sun.color = (1.0, 0.86, 0.68)
so = bpy.data.objects.new("sun", sun)
so.rotation_euler = (math.radians(72), 0, math.radians(-40))
sc.collection.objects.link(so)

# ---------------------------------------------------------------- camera
cam = bpy.data.cameras.new("cam")
cam.lens = 50
cam.sensor_fit = "HORIZONTAL"
cam.dof.use_dof = True
cam.dof.aperture_fstop = 2.2
co = bpy.data.objects.new("cam", cam)
sc.collection.objects.link(co)
sc.camera = co
CAM_DIST = 12.0
HALF_W = CAM_DIST * 18 / 50  # visible half width at the character plane
focus = bpy.data.objects.new("focus", None)
sc.collection.objects.link(focus)
cam.dof.focus_object = focus

# ---------------------------------------------------------------- ground + path
G = mat("grass", srgb("#3f8a22"), rough=0.9)
gn = G.node_tree.nodes
noise = gn.new("ShaderNodeTexNoise")
noise.inputs["Scale"].default_value = 3.0
ramp = gn.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].color = (*srgb("#3d7a24"), 1)
ramp.color_ramp.elements[1].color = (*srgb("#79b636"), 1)
G.node_tree.links.new(noise.outputs["Fac"], ramp.inputs[0])
G.node_tree.links.new(ramp.outputs[0], gn["Principled BSDF"].inputs["Base Color"])

bpy.ops.mesh.primitive_plane_add(size=1)
ground = bpy.context.object
ground.scale = (80, 80, 1)
ground.location = (0, 30, 0)
ground.data.materials.append(G)

# meandering dirt path the character walks on
PATH = mat("path", srgb("#d9c18f"), rough=0.95)
verts, faces = [], []
for i in range(80):
    x = -14 + i * 0.35
    y = 0.15 * math.sin(x * 0.7)
    verts += [(x, y - 0.55, 0.012), (x, y + 0.55, 0.012)]
    if i:
        a = 2 * (i - 1)
        faces.append((a, a + 2, a + 3, a + 1))
pm = bpy.data.meshes.new("path")
pm.from_pydata(verts, [], faces)
path = bpy.data.objects.new("path", pm)
path.data.materials.append(PATH)
sc.collection.objects.link(path)

# rolling background hills
HILL = [mat(f"hill{i}", srgb(c), rough=0.95) for i, c in enumerate(["#3f8a26", "#5a9e34", "#78ad52"])]
for i, (x, y, sx, sz) in enumerate([(-9, 22, 14, 3.2), (6, 26, 16, 4.2), (18, 30, 12, 3.0),
                                     (-20, 34, 16, 5.0), (0, 48, 30, 7.0), (28, 44, 18, 5.5)]):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, location=(x, y, -sz * 0.35))
    h = bpy.context.object
    h.scale = (sx, sx * 0.6, sz)
    for p in h.data.polygons:
        p.use_smooth = True
    h.data.materials.append(HILL[min(2, i // 2)])

# stylised trees on the hills
TRUNK = mat("trunk", srgb("#6b4a2f"), rough=0.8)
LEAF = mat("leaf", srgb("#2f7a22"), rough=0.7, sss=0.04)
for x, y, s in [(-7.5, 12, 1.1), (-3.2, 18, 0.9), (4.8, 14, 1.2), (9.5, 20, 0.8), (13, 12, 1.0), (-12, 16, 0.9), (1.2, 26, 0.8), (-1.5, 9, 0.7)]:
    bpy.ops.mesh.primitive_cylinder_add(radius=0.12 * s, depth=2.2 * s, location=(x, y, 1.1 * s))
    bpy.context.object.data.materials.append(TRUNK)
    for j in range(3):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=0.7 * s,
                                              location=(x + random.uniform(-.4, .4), y + random.uniform(-.2, .2),
                                                        (1.9 + j * 0.4) * s))
        o = bpy.context.object
        smooth(o, 1)
        o.data.materials.append(LEAF)

# grass blades: one mesh of thin triangles (cheap in Cycles)
GH = mat("grassblade", srgb("#4a9426"), rough=0.6, sss=0.05)
gv, gf = [], []
rnd = random.Random(11)
for i in range(26000):
    x = rnd.uniform(-10, 10)
    y = rnd.uniform(-3.0, 7.0)
    if abs(y - 0.15 * math.sin(x * 0.7)) < 0.62:
        continue
    h = rnd.uniform(0.07, 0.22) * (1 + 0.04 * max(0, y))
    w = 0.012 + 0.002 * max(0, y)
    a = rnd.uniform(0, math.pi)
    dx, dy = math.cos(a) * w, math.sin(a) * w
    lx, ly = rnd.uniform(-0.05, 0.05), rnd.uniform(-0.05, 0.05)
    n = len(gv)
    gv += [(x - dx, y - dy, 0), (x + dx, y + dy, 0), (x + lx, y + ly, h)]
    gf.append((n, n + 1, n + 2))
gm = bpy.data.meshes.new("grass")
gm.from_pydata(gv, [], gf)
gobj = bpy.data.objects.new("grass", gm)
gobj.data.materials.append(GH)
sc.collection.objects.link(gobj)

# flowers
FL = [mat("fw", (0.95, 0.95, 0.92), rough=0.5), mat("fy", srgb("#f5c842"), rough=0.5),
      mat("fp", srgb("#e98bb0"), rough=0.5)]
for i in range(140):
    x = random.uniform(-9, 9)
    y = random.uniform(-2.5, 6)
    if abs(y - 0.15 * math.sin(x * 0.7)) < 0.8:
        continue
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.035, location=(x, y, 0.16))
    bpy.context.object.data.materials.append(random.choice(FL))

# clouds: clustered spheres with soft white
CL = mat("cloud", (1, 1, 1), rough=1.0, sss=0.6)
clouds = []
for cx, cz, cy, s in [(-14, 6.2, 40, 2.6), (-1, 7.4, 46, 3.2), (12, 6.0, 42, 2.4), (24, 7.5, 50, 3.2), (34, 6.4, 44, 2.6)]:
    parent = bpy.data.objects.new("cloud", None)
    sc.collection.objects.link(parent)
    parent.location = (cx, cy, cz)
    for j in range(9):
        r = s * random.uniform(0.45, 0.8)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=r,
                                              location=(random.uniform(-1.6, 1.6) * s, random.uniform(-.4, .4) * s,
                                                        random.uniform(-0.1, 0.5) * s))
        o = bpy.context.object
        o.scale.z = 0.75
        smooth(o, 1)
        o.data.materials.append(CL)
        o.parent = parent
    clouds.append((parent, cx))

# ---------------------------------------------------------------- Oren
OR = mat("oren", srgb("#ff4a00"), rough=0.42, coat=0.3)
EYE = mat("eye", (0.01, 0.01, 0.012), rough=0.15, coat=1.0)
WH = mat("white", (1, 1, 1), rough=0.2, emit=(1, 1, 1), emit_s=2.0)
FOOT = mat("foot", srgb("#3a2a22"), rough=0.6)
SPROUT = mat("sprout", srgb("#5fbf3a"), rough=0.5, sss=0.2)
CHEEK = mat("cheek", srgb("#ff5f6d"), rough=0.6)

rig = bpy.data.objects.new("oren", None)
sc.collection.objects.link(rig)
body_piv = bpy.data.objects.new("bodypiv", None)
sc.collection.objects.link(body_piv)
body_piv.parent = rig

R = 0.36
bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=R, location=(0, 0, 0))
body = bpy.context.object
body.scale = (1.0, 0.92, 1.05)
smooth(body, 1)
body.data.materials.append(OR)
body.parent = body_piv
body.location = (0, 0, R * 1.05 + 0.1)

def part(kind, loc, scale, m, parent, **kw):
    if kind == "sphere":
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1)
    else:
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=1, depth=1)
    o = bpy.context.object
    o.scale = scale
    for p in o.data.polygons:
        p.use_smooth = True
    o.data.materials.append(m)
    o.parent = parent
    o.location = loc
    for k, v in kw.items():
        setattr(o, k, v)
    return o

bz = R * 1.05 + 0.1
for sx in (-1, 1):
    part("sphere", (sx * 0.13, -0.31, bz + 0.06), (0.055, 0.04, 0.075), EYE, body_piv)
    part("sphere", (sx * 0.13 + 0.02, -0.345, bz + 0.09), (0.018, 0.012, 0.018), WH, body_piv)
    part("sphere", (sx * 0.22, -0.27, bz - 0.04), (0.05, 0.02, 0.03), CHEEK, body_piv)
stem = part("cyl", (0, 0, bz + R * 1.05 + 0.08), (0.018, 0.018, 0.18), SPROUT, body_piv)
leaf = part("sphere", (0.09, 0, bz + R * 1.05 + 0.18), (0.11, 0.03, 0.05), SPROUT, body_piv,
            rotation_euler=(0, math.radians(-25), 0))
arms = []
for sx in (-1, 1):
    piv = bpy.data.objects.new("armpiv", None)
    sc.collection.objects.link(piv)
    piv.parent = body_piv
    piv.location = (sx * R * 0.92, 0, bz - 0.02)
    part("sphere", (sx * 0.03, 0, -0.1), (0.065, 0.06, 0.13), OR, piv)
    arms.append(piv)
feet = []
for sx in (-1, 1):
    f = part("sphere", (sx * 0.14, -0.02, 0.06), (0.1, 0.13, 0.065), FOOT, rig)
    feet.append(f)


# ---------------------------------------------------------------- per-frame
def pose(frame):
    t = frame / FPS
    st = char_state(t, 3)
    # camera: slow cinematic push-in and drift
    k = t / (N / FPS)
    co.location = (0.6 - 0.8 * k, -CAM_DIST + 1.2 * k, 1.35)
    look = Vector((0.3 - 0.6 * k, 0, 1.35))
    d = look - co.location
    co.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    for parent, cx in clouds:
        parent.location.x = cx - 0.12 * t
    if not st["present"]:
        rig.location = (0, -200, 0)
        focus.location = (0, 0, 0.7)
        return
    x = (st["x"] - 0.5) * 2 * HALF_W
    y = 0.15 * math.sin(x * 0.7)
    ph = st["phase"]
    bob = abs(math.sin(ph)) * 0.06 if st["moving"] else 0
    z = st["hop"] * 0.8 * 0.75
    rig.location = (x, y, z)
    focus.location = (x, y, 0.6)
    # face direction: 3/4 view while walking, front when stopped
    rig.rotation_euler = (0, 0, math.radians(-38) if st["moving"] else 0)
    body_piv.location = (0, 0, bob)
    squash = 1.0
    if st["hop"] > 0:
        squash = 1 + 0.08 * st["hop"]
    body_piv.scale = (1 / math.sqrt(squash), 1 / math.sqrt(squash), squash)
    body_piv.rotation_euler = (math.sin(ph) * 0.06 if st["moving"] else 0, 0, 0)
    for i, f in enumerate(feet):
        s = math.sin(ph + i * math.pi) if st["moving"] else 0
        f.location.y = -0.02 - 0.14 * s
        f.location.z = 0.06 + max(0, s) * 0.08
    # arms swing / wave
    arms[0].rotation_euler = (math.sin(ph) * 0.5 if st["moving"] else 0, 0, 0)
    if st["wave"] > 0:
        arms[1].rotation_euler = (0, math.radians(-140) * st["wave"] + math.sin(t * 14) * 0.35 * st["wave"], 0)
    else:
        arms[1].rotation_euler = (-math.sin(ph) * 0.5 if st["moving"] else 0, 0, 0)


frames = [f for f in range(start, end) if f >= 315 or f % 2 == 0]
for fr in frames:
    path_png = os.path.join(OUT, f"f_{fr:04d}.png")
    if os.path.exists(path_png):
        continue
    pose(fr)
    sc.render.filepath = path_png
    bpy.ops.render.render(write_still=True)
    print("rendered", fr, flush=True)
