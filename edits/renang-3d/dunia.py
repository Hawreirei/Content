"""Dunia kolam: kamera rekaman asli, latar dari pelat foto (rekaman tanpa orang) yang diproyeksikan, air, bawah air.
Satuan meter. Kamera asli di (0,0,.257) menghadap +Y, air di z=0, bibir kolam y=2.38."""
import bpy, numpy as np, os
from mathutils import Vector, Matrix
from orang import bahan, benjol
FPX, HZ, TK = 740., 640., .257; TEPI, UJUNG, DASAR = 2.38, 15.8, -1.25; KIRI = lambda y: -1.58 + (y - 4.05) * (-2.95 + 1.58) / (15.8 - 4.05)
PITCH = np.arctan((HZ - 512) / FPX)
def titik(px, py, d):   # piksel rekaman (576x1024) pada jarak d meter -> dunia
    return Vector(((px - 288) / FPX * d, d, TK + (HZ - py) / FPX * d))
class N:                # pembantu simpul shader
    def __init__(s, m): m.use_nodes = True; s.t = m.node_tree; s.t.nodes.clear(); s.o = s.t.nodes.new("ShaderNodeOutputMaterial")
    def __call__(s, tipe, *masuk, **k):
        n = s.t.nodes.new("ShaderNode" + tipe)
        for a, v in k.items(): setattr(n, a, v)
        for i, v in enumerate(masuk):
            if v is None: continue
            i = v[0] if isinstance(v, tuple) and isinstance(v[0], str) and len(v) == 2 else i; v = v[1] if isinstance(v, tuple) and isinstance(v[0], str) and len(v) == 2 else v
            if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, n.inputs[i])
            else: n.inputs[i].default_value = v
        return n
    def mt(s, op, a, b=0., c=0.): return s("Math", a, b, c, operation=op).outputs[0]
    def ramp(s, f, *st, mode="LINEAR"):
        n = s("ValToRGB", f); e = n.color_ramp.elements; n.color_ramp.interpolation = mode
        while len(e) < len(st): e.new(.5)
        for q, (p, c) in zip(e, st): q.position = p; q.color = (*c, 1) if len(c) == 3 else c
        return n.outputs[0]
    def mix(s, f, a, b, mode="MIX"): n = s("Mix", data_type="RGBA", blend_type=mode); [s.t.links.new(v, n.inputs[i]) if isinstance(v, bpy.types.NodeSocket) else setattr(n.inputs[i], "default_value", v if i == 0 or len(v) == 4 else (*v, 1)) for i, v in ((0, f), (6, a), (7, b))]; return n.outputs[2]
    def keluar(s, x): s.t.links.new(x, s.o.inputs[0])

def grup_air(sc):
    """Simpul 'Air': tambah kaustik + kabut biru sesuai jarak. Nyala bila kamera di bawah air (sc['bawah'])."""
    g = bpy.data.node_groups.new("Air", "ShaderNodeTree"); g.interface.new_socket("Shader", in_out="INPUT", socket_type="NodeSocketShader"); g.interface.new_socket("Warna", in_out="INPUT", socket_type="NodeSocketColor"); g.interface.new_socket("Shader", in_out="OUTPUT", socket_type="NodeSocketShader")
    n = N.__new__(N); n.t = g; I = g.nodes.new("NodeGroupInput"); O = g.nodes.new("NodeGroupOutput")
    v = n("Value"); v.outputs[0].default_value = 0; d = g.driver_add(f'nodes["{v.name}"].outputs[0].default_value').driver; d.type = "AVERAGE"; q = d.variables.new(); q.type = "SINGLE_PROP"; q.targets[0].id_type = "SCENE"; q.targets[0].id = sc; q.targets[0].data_path = '["bawah"]'
    w = n("Value"); d = g.driver_add(f'nodes["{w.name}"].outputs[0].default_value').driver; d.type = "AVERAGE"; q = d.variables.new(); q.type = "SINGLE_PROP"; q.targets[0].id_type = "SCENE"; q.targets[0].id = sc; q.targets[0].data_path = '["waktu"]'
    geo = n("NewGeometry"); sp = n("SeparateXYZ", geo.outputs["Position"]).outputs; x = n.mt("ADD", sp[0], n.mt("MULTIPLY", sp[2], .35)); y = n.mt("ADD", sp[1], n.mt("MULTIPLY", sp[2], .25)); p = n("CombineXYZ", x, y, n.mt("MULTIPLY", w.outputs[0], .55)).outputs[0]
    nz = n("TexNoise", ("Vector", p), ("Scale", 1.6), ("Detail", 2.)); pp = n("VectorMath", p, n("VectorMath", nz.outputs[1], (.55, .55, .2), operation="MULTIPLY").outputs[0], operation="ADD").outputs[0]
    k = 1.
    for sk in (2.6, 4.3): vo = n("TexVoronoi", ("Vector", pp), ("Scale", sk), feature="DISTANCE_TO_EDGE"); e = n.mt("POWER", n.mt("SUBTRACT", 1., n.mt("MULTIPLY", vo.outputs[0], 2.1), 0.), 9.); k = e if k == 1. else n.mt("ADD", k, n.mt("MULTIPLY", e, .6))
    k = n.mt("MINIMUM", n.mt("MAXIMUM", k, 0.), 1.6); nn = n("SeparateXYZ", geo.outputs["Normal"]).outputs[2]; k = n.mt("MULTIPLY", k, n.mt("ADD", .28, n.mt("MULTIPLY", n.mt("MAXIMUM", nn, 0.), .9))); k = n.mt("MULTIPLY", k, n.mt("LESS_THAN", sp[2], -.02))
    ek = n("Emission", n.mix(1., I.outputs[1], (.75, 1., .93), "MULTIPLY"), n.mt("MULTIPLY", k, 1.25)).outputs[0]; a = n("AddShader", I.outputs[0], ek).outputs[0]
    jr = n("CameraData").outputs[2]; f = n.mt("SUBTRACT", 1., n.mt("EXPONENT", n.mt("MULTIPLY", n.mt("POWER", n.mt("DIVIDE", jr, 9.5), 1.35), -1.))); vd = n("SeparateXYZ", geo.outputs["Incoming"]).outputs[2]
    kb = n("Emission", n.ramp(n.mt("ADD", .5, n.mt("MULTIPLY", vd, -.9)), (.0, (.004, .085, .16)), (.45, (.012, .25, .36)), (.72, (.05, .50, .58)), (1., (.22, .80, .82))), 1.).outputs[0]
    lp = n("LightPath").outputs[0]; F = n.mt("MULTIPLY", n.mt("MULTIPLY", f, v.outputs[0]), lp); m = n("MixShader", F, a, kb).outputs[0]; g.links.new(m, O.inputs[0]); return g

def basahi(g, *obj):    # sisipkan simpul Air di semua bahan milik objek
    sudah = set()
    for o in obj:
        for m in getattr(o.data, "materials", []):
            if m is None or m.name in sudah or m.get("air"): continue
            sudah.add(m.name); m["air"] = 1; t = m.node_tree; O = next(n for n in t.nodes if n.type == "OUTPUT_MATERIAL"); l = O.inputs[0].links[0]; s = l.from_socket; q = t.nodes.new("ShaderNodeGroup"); q.node_tree = g; b = t.nodes.get("Principled BSDF"); q.inputs[1].default_value = tuple(b.inputs[0].default_value) if b and not b.inputs[0].links else (.012, .010, .010, 1) if any(x.type == "BSDF_HAIR_PRINCIPLED" for x in t.nodes) else (.45, .32, .25, 1)
            if b and b.inputs[0].links: t.links.new(b.inputs[0].links[0].from_socket, q.inputs[1])
            t.links.new(s, q.inputs[0]); t.links.new(q.outputs[0], O.inputs[0])

def jala(nama, V, F, m, uv=None, halus=False):
    me = bpy.data.meshes.new(nama); me.from_pydata([tuple(v) for v in V], [], F); me.materials.append(m)
    if uv is not None: l = me.uv_layers.new(name="UVMap"); l.data.foreach_set("uv", np.array([uv[i] for f in F for i in f], float).ravel())
    if halus: me.polygons.foreach_set("use_smooth", [True] * len(F))
    o = bpy.data.objects.new(nama, me); bpy.context.scene.collection.objects.link(o); return o

def bangun(sc, pelat):
    """Buat seluruh dunia. pelat = PNG 576x1024 rekaman tanpa orang."""
    sc["bawah"] = 0.; sc["waktu"] = 0.; sc["ux"] = -.55; sc["uy"] = 3.2; sc["buih"] = 1.; g = grup_air(sc); D = {"air": g}
    im = bpy.data.images.load(pelat)
    # latar melingkar: pelat foto diproyeksikan dari kamera asli, di luar bingkai dicerminkan
    R = 17.; na, nz = 288, 60; A = np.linspace(-np.pi, np.pi, na + 1); tz = np.tan(np.linspace(np.radians(-6), np.radians(62), nz + 1)); V, UV = [], []; hal = np.arctan(288 / FPX); cp, sp_ = np.cos(PITCH), np.sin(PITCH)
    for a in A:
        k = np.floor((a + hal) / (2 * hal)); b = a - k * 2 * hal; b = -b if int(k) % 2 else b
        for t in tz: d = np.array([np.sin(b), np.cos(b), t]); y = d[1]*cp + d[2]*sp_; z = -d[1]*sp_ + d[2]*cp; V.append((R*np.sin(a), R*np.cos(a), TK + R*t)); UV.append((.5 + d[0]/y*FPX/576, .5 + z/y*FPX/1024))
    bl = np.repeat(np.clip((abs(A) - hal) / .10, 0, 1), nz + 1); F = [(i*(nz+1)+j, (i+1)*(nz+1)+j, (i+1)*(nz+1)+j+1, i*(nz+1)+j+1) for i in range(na) for j in range(nz)]
    m = bpy.data.materials.new("latar"); n = N(m); t = n("TexImage", n("UVMap").outputs[0], extension="EXTEND"); t.image = im; t2 = n("TexImage", n("UVMap").outputs[0], extension="EXTEND"); t2.image = bpy.data.images.load(pelat.replace(".png", "_kabur.png")); at = n("Attribute"); at.attribute_name = "luar"; n.keluar(n("Emission", n.mix(at.outputs[2], t.outputs[0], t2.outputs[0]), 1.).outputs[0]); o = jala("latar", V, F, m, UV); q = o.data.attributes.new("luar", "FLOAT", "POINT"); q.data.foreach_set("value", bl.astype(np.float32)); o.visible_diffuse = False; o.visible_shadow = False; D["latar"] = o
    # dek batu di sisi kamera, dari pelat yang sama
    G = [(x, y) for y in np.linspace(.30, TEPI, 40) for x in np.linspace(-1.6, 1.6, 40)]; UV = []
    for x, y in G: d = np.array([x, y, -TK]); yy = d[1]*cp + d[2]*sp_; z = -d[1]*sp_ + d[2]*cp; UV.append((.5 + d[0]/yy*FPX/576, .5 + z/yy*FPX/1024))
    m = bpy.data.materials.new("dek"); n = N(m); t = n("TexImage", n("UVMap").outputs[0], extension="MIRROR"); t.image = im; e = n("Emission", t.outputs[0], .92).outputs[0]; n.keluar(n("AddShader", e, n("BsdfGlossy", (.05, .05, .05, 1), .25).outputs[0]).outputs[0]); D["dek"] = jala("dek", [(x, y, .004) for x, y in G], [(j*40+i, j*40+i+1, (j+1)*40+i+1, (j+1)*40+i) for j in range(39) for i in range(39)], m, UV)
    # permukaan air
    m = bpy.data.materials.new("air"); n = N(m); w = n("Value"); dr = m.node_tree.driver_add(f'nodes["{w.name}"].outputs[0].default_value').driver; dr.type = "AVERAGE"; q = dr.variables.new(); q.type = "SINGLE_PROP"; q.targets[0].id_type = "SCENE"; q.targets[0].id = sc; q.targets[0].data_path = '["waktu"]'
    geo = n("NewGeometry"); s = n("SeparateXYZ", geo.outputs["Position"]).outputs; p = n("CombineXYZ", s[0], s[1], n.mt("MULTIPLY", w.outputs[0], .35)).outputs[0]
    r1 = n("TexNoise", ("Vector", p), ("Scale", 2.4), ("Detail", 3.), ("Roughness", .5), ("Distortion", .6)).outputs[0]; r2 = n("TexNoise", ("Vector", p), ("Scale", 9.), ("Detail", 2.), ("Distortion", 1.)).outputs[0]; h = n.mt("ADD", r1, n.mt("MULTIPLY", r2, .16)); bu = n("Bump", ("Strength", .55), ("Distance", .085), ("Height", h)).outputs[0]
    fr = n("Fresnel", 1.33, bu).outputs[0]; jr = n("CameraData").outputs[2]; tn = n.ramp(n.mt("DIVIDE", s[1], 16.), (.14, (.055, .52, .64)), (.30, (.065, .60, .74)), (1., (.10, .66, .80))); kil = n.ramp(h, (.40, (.72, .80, .84)), (.58, (1., 1., 1.)), (.68, (1.35, 1.25, 1.18)))
    badan = n("Emission", n.mix(1., tn, kil, "MULTIPLY"), .92).outputs[0]; bening = n("BsdfTransparent", (.45, .88, .92, 1)).outputs[0]; ld = n("LayerWeight", .5, bu).outputs[1]; isi = n("MixShader", n.mt("MINIMUM", n.mt("ADD", .42, n.mt("MULTIPLY", ld, .75)), .96), bening, badan).outputs[0]; gl = n("BsdfGlossy", (.95, .97, 1., 1), .045, ("Normal", bu)).outputs[0]; atas = n("MixShader", n.mt("MULTIPLY", fr, .42), isi, gl).outputs[0]
    cs = n.mt("ABSOLUTE", n("VectorMath", geo.outputs["Incoming"], bu, operation="DOT_PRODUCT").outputs[1]); dalam = n.ramp(cs, (.0, (.02, .30, .42)), (.30, (.03, .42, .52)), (.52, (.10, .66, .72)), (.66, (.55, .95, .95)), (.9, (.95, 1.05, 1.05))); bw = n("Emission", n.mix(.75, dalam, n.mix(1., dalam, kil, "MULTIPLY")), 1.05).outputs[0]
    pos = []
    for kunci_ in ("ux", "uy", "buih"): vv = n("Value"); dr = m.node_tree.driver_add(f'nodes["{vv.name}"].outputs[0].default_value').driver; dr.type = "AVERAGE"; q = dr.variables.new(); q.type = "SINGLE_PROP"; q.targets[0].id_type = "SCENE"; q.targets[0].id = sc; q.targets[0].data_path = f'["{kunci_}"]'; pos.append(vv.outputs[0])
    dx = n.mt("MULTIPLY", n.mt("SUBTRACT", s[0], pos[0]), 1.7); dy = n.mt("SUBTRACT", s[1], pos[1]); jk = n.mt("SQRT", n.mt("ADD", n.mt("MULTIPLY", dx, dx), n.mt("MULTIPLY", dy, dy))); bn = n("TexNoise", ("Vector", p), ("Scale", 26.), ("Detail", 4.), ("Roughness", .7)).outputs[0]
    busa = n.mt("MINIMUM", n.mt("MAXIMUM", n.mt("MULTIPLY", n.mt("SUBTRACT", n.mt("ADD", bn, n.mt("MULTIPLY", n.mt("EXPONENT", n.mt("MULTIPLY", jk, -2.6)), n.mt("MULTIPLY", pos[2], .75))), .80), 6.), 0.), .95); putih = n("Emission", (.90, .98, 1., 1.), .95).outputs[0]
    n.keluar(n("MixShader", busa, n("MixShader", geo.outputs["Backfacing"], atas, bw).outputs[0], putih).outputs[0]); NX, NY = 90, 120; X, Y = np.linspace(-9, 9, NX), np.linspace(TEPI, 17.05, NY); o = jala("air", [(x, y, 0) for y in Y for x in X], [(j*NX+i, j*NX+i+1, (j+1)*NX+i+1, (j+1)*NX+i) for j in range(NY-1) for i in range(NX-1)], m, halus=True); o.visible_shadow = False; o.visible_diffuse = False; basahi(g, o); D["muka_air"] = o
    # bak kolam: dasar, dinding, garis lintasan
    m = bpy.data.materials.new("keramik"); n = N(m); geo = n("NewGeometry"); s = n("SeparateXYZ", geo.outputs["Position"]).outputs; nr = n("SeparateXYZ", geo.outputs["Normal"]).outputs
    def nat(u, v): fu, fv = (n.mt("ABSOLUTE", n.mt("SUBTRACT", n.mt("FRACT", n.mt("MULTIPLY", a, 5.)), .5)) for a in (u, v)); return n.mt("GREATER_THAN", n.mt("MAXIMUM", fu, fv), .468)
    dt = n.mt("GREATER_THAN", n.mt("ABSOLUTE", nr[2]), .5); sx = n.mt("GREATER_THAN", n.mt("ABSOLUTE", nr[0]), .5); u = n.mt("ADD", n.mt("MULTIPLY", sx, s[1]), n.mt("MULTIPLY", n.mt("SUBTRACT", 1., sx), s[0])); v_ = n.mt("ADD", n.mt("MULTIPLY", dt, s[1]), n.mt("MULTIPLY", n.mt("SUBTRACT", 1., dt), s[2])); G_ = nat(u, v_); sel = n("TexWhiteNoise", n("VectorMath", n("VectorMath", geo.outputs["Position"], (5., 5., 5.), operation="MULTIPLY").outputs[0], operation="FLOOR").outputs[0]).outputs[0]
    ker = n.mix(sel, (.10, .56, .68), (.17, .68, .78)); ker = n.mix(G_, ker, (.42, .80, .84)); gar = n.mt("MULTIPLY", dt, n.mt("LESS_THAN", n.mt("ABSOLUTE", n.mt("SUBTRACT", n.mt("PINGPONG", n.mt("ADD", s[0], 21.25), 1.25), 0.)), .11)); ker = n.mix(gar, ker, (.012, .06, .20)); b = n("BsdfPrincipled", ker, ("Roughness", .35)); b.name = "Principled BSDF"; n.keluar(b.outputs[0])
    x0, x1, y0, y1, z0 = -4., 8.5, TEPI + .02, 17., DASAR; P = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, -.004), (x1, y0, -.004), (x1, y1, -.004), (x0, y1, -.004)]; o = jala("bak", P, [(0, 1, 2, 3), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], m); basahi(g, o); D["bak"] = o
    # cahaya
    w = bpy.data.worlds.new("langit"); sc.world = w; w.use_nodes = True; b = w.node_tree.nodes["Background"]; b.inputs[0].default_value = (.50, .66, .92, 1); b.inputs[1].default_value = .50
    l = bpy.data.lights.new("matahari", "SUN"); l.energy = 3.4; l.angle = .012; l.color = (1, .95, .86); mo = bpy.data.objects.new("matahari", l); sc.collection.objects.link(mo); mo.rotation_euler = Vector((-.45, .55, -1.)).to_track_quat("-Z", "Y").to_euler(); D["matahari"] = mo
    l = bpy.data.lights.new("pantul", "AREA"); l.energy = 26; l.size = 3; l.color = (.45, .9, 1.); a = bpy.data.objects.new("pantul", l); sc.collection.objects.link(a); a.location = (.2, 2.6, -.05); a.rotation_euler = (np.pi, 0, 0); a.visible_camera = False; a.visible_glossy = False; D["pantul"] = a
    k = bpy.data.cameras.new("kamera"); k.sensor_fit = "VERTICAL"; k.sensor_height = 24; k.lens = 24 * FPX / 1024; k.clip_start = .01; ko = bpy.data.objects.new("kamera", k); sc.collection.objects.link(ko); sc.camera = ko; ko.location = (0, 0, TK); ko.rotation_euler = (np.pi / 2 + PITCH, 0, 0); D["kamera"] = ko; return D

def siapkan(sc, x=432, y=768, spp=12):
    sc.render.engine = "CYCLES"; c = sc.cycles; c.samples = spp; c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.max_bounces = 5; c.transparent_max_bounces = 8; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 2.; c.sample_clamp_direct = 8.
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = x, y, 100; sc.view_settings.view_transform = "Standard"; sc.render.fps = 30; sc.render.use_persistent_data = True; sc.render.image_settings.file_format = "PNG"
