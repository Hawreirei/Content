import sys, time; sys.path.insert(0, sys.path[0]); import bpy
bpy.ops.wm.read_factory_settings(use_empty=True); from orang import *
s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.samples = 12; s.cycles.use_denoising = True; s.render.resolution_x, s.render.resolution_y = 1300, 900; s.view_settings.view_transform = "Standard"
w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.55, .7, .9, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .45
l = bpy.data.lights.new("m", "SUN"); l.energy = 3.; l.angle = .02; lo = bpy.data.objects.new("m", l); s.collection.objects.link(lo); lo.rotation_euler = (.7, .2, -.6)
h, u = hariri(), uka(); kacamata(h); kacamata(u); u.ekspresi(senyum=.9); h.ekspresi(kesal=.8, meringis=.4); import sys; h.rig.location.x = -.5; u.rig.location.x = .5
c = bpy.data.cameras.new("k"); co = bpy.data.objects.new("k", c); s.collection.objects.link(co); s.camera = co
def kam(p, ke, f): co.location = p; co.rotation_euler = (Vector(ke) - Vector(p)).to_track_quat("-Z", "Y").to_euler(); c.lens = f
out = sys.argv[-1]
for i, (p, ke, f, r) in enumerate([((0, -4.2, 1.1), (0, 0, .88), 60, (560, 560)), ((-.8, -.75, h.pus[2]+.05), (-.5, 0, h.pus[2]), 60, (560, 560)), ((.85, -.7, u.pus[2]+.05), (.5, 0, u.pus[2]), 60, (560, 560)), ((1.5, .5, u.pus[2]+.1), (.5, 0, u.pus[2]-.1), 60, (560, 560))]):
    s.render.resolution_x, s.render.resolution_y = r; kam(p, ke, f); s.render.filepath = f"{out}/o{i}.png"; bpy.ops.render.render(write_still=True)
