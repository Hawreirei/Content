"""Lembar ekspresi: python uji_wajah.py <keluar.png>"""
import sys, bpy; bpy.ops.wm.read_factory_settings(use_empty=True); from orang import *
s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.samples = 12; s.cycles.use_denoising = True; s.render.resolution_x, s.render.resolution_y = 1500, 620; s.view_settings.view_transform = "Standard"
w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.5, .66, .92, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .5
l = bpy.data.lights.new("m", "SUN"); l.energy = 3.2; lo = bpy.data.objects.new("m", l); s.collection.objects.link(lo); lo.rotation_euler = Vector((-.35, .75, -.8)).to_track_quat("-Z", "Y").to_euler()
V = [("mouth-corner-puller", 1., "mouth-open", .35, "mouth-upward-retraction", .0, .80, .005), ("mouth-corner-puller", 1., "mouth-open", .35, "mouth-upward-retraction", .35, .80, .000), ("mouth-corner-puller", .7, "mouth-open", .45, "mouth-parling", .6, .84, .000), ("mouth-retraction", .6, "mouth-open", .35, "mouth-corner-puller", .8, .80, -.002), ("mouth-corner-puller", 1., "mouth-parling", .5, "mouth-elevation", .2, .80, -.002)]
import orang
for i, v in enumerate(V):
    orang.EKSPRESI["tawa"] = {**{v[k]: v[k+1] for k in (0, 2, 4)}, "eyebrows-left-inner-up": .6, "eyebrows-right-inner-up": .6, "eyebrows-left-up": .5, "eyebrows-right-up": .5, "eye-left-slit": .15, "eye-right-slit": .15}; orang.GIGI = ([v[6], .92, .96], [0, v[7], 0])
    for b in (hariri, uka): o = b(); kacamata(o, di_dahi=True); o.rig.location = (i * .29 - .58, 0 if b is uka else -.6, -o.pus[2] + (.17 if b is uka else -.17)); o.rig.rotation_euler = (0, 0, .3 if i % 2 else 0); o.ekspresi(tawa=1.)
c = bpy.data.cameras.new("k"); co = bpy.data.objects.new("k", c); s.collection.objects.link(co); s.camera = co; co.location = (0, -4, -.02); co.rotation_euler = (np.pi / 2, 0, 0); c.type = "ORTHO"; c.ortho_scale = 1.42; s.render.resolution_y = 660; s.render.filepath = sys.argv[-1]; bpy.ops.render.render(write_still=True)
