"""Manusia 3D dari data MakeHuman (npm: makehuman-data): tubuh, tulang, ekspresi (shape key), mata, alis, rambut, baju renang, kacamata.
Satuan meter, Z ke atas, menghadap -Y. Tokoh generik, bukan kemiripan wajah orang asli."""
import bpy, json, os, numpy as np
from mathutils import Vector, Matrix, Quaternion
from mathutils.kdtree import KDTree
MH = os.environ["MH"]; J = lambda p: json.load(open(os.path.join(MH, p)))
_m = J("public/data/models/human_full_size.json"); _V = np.array(_m["vertices"], float).reshape(-1, 3); _UV = np.array(_m["uvs"][0], float).reshape(-1, 2)
_MAT = [x["DbgName"] for x in _m["materials"]]; _BN = [b["name"].split("____")[0] for b in _m["bones"]]
_SI = np.array(_m["skinIndices"]).reshape(-1, 4); _SW = np.array(_m["skinWeights"], float).reshape(-1, 4)
_f = np.array(_m["faces"]).reshape(-1, 10); assert (_f[:, 0] == 11).all(); _FV, _FM, _FU = _f[:, 1:5], _f[:, 5], _f[:, 6:10]
_N = sorted(J("src/json/targets/target-list.json")["targets"]); _B = np.memmap(os.path.join(MH, "public/data/targets/targets.bin"), dtype="<i2", mode="r").reshape(len(_N), -1, 3); _IX = {n.replace("data/targets/", "").replace(".target", ""): i for i, n in enumerate(_N)}
RIG = J("src/json/rigs/default.json")
T = lambda n: _B[_IX[n]].astype(float) / 1000
S = lambda V: np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1) * .1      # dm, Y-atas -> m, Z-atas
UNIT = "expression/units/asian/"
EKSPRESI = {  # nama -> gabungan otot wajah
    "senyum": {"mouth-corner-puller": 1, "mouth-parling": .5, "mouth-elevation": .2, "eye-left-slit": .2, "eye-right-slit": .2, "eyebrows-left-inner-up": .3, "eyebrows-right-inner-up": .3}, "buka": {"mouth-open": 1}, "sipit_L": {"eye-left-slit": .8, "eyebrows-left-down": .7}, "sipit_R": {"eye-right-slit": .8, "eyebrows-right-down": .7},
    "alis_naik": {"eyebrows-left-up": 1, "eyebrows-right-up": 1, "eye-left-opened-up": .5, "eye-right-opened-up": .5}, "kesal": {"eyebrows-left-down": 1, "eyebrows-right-down": 1, "nose-compression": .4, "mouth-compression": .5}, "manyun": {"mouth-protusion": .8, "mouth-pursing": .5, "mouth-depression": .4}, "meringis": {"mouth-retraction": .9, "mouth-parling": .6, "mouth-upward-retraction": .5, "nose-left-elevation": .5, "nose-right-elevation": .5},
    "kedip": {"eye-left-closure": 1, "eye-right-closure": 1}, "tawa": {"mouth-corner-puller": .8, "mouth-retraction": .6, "mouth-open": .35, "eye-left-slit": .15, "eye-right-slit": .15, "eyebrows-left-inner-up": .6, "eyebrows-right-inner-up": .6, "eyebrows-left-up": .5, "eyebrows-right-up": .5}, "bingung": {"eyebrows-left-inner-up": 1, "eyebrows-right-inner-up": 1, "mouth-depression": .5}}

def bahan(nama, warna, kasar=.5, **k):
    m = bpy.data.materials.new(nama); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]; b.inputs["Base Color"].default_value = (*warna, 1); b.inputs["Roughness"].default_value = kasar
    for a, v in k.items(): b.inputs[a.replace("_", " ")].default_value = v
    return m

def benjol(m, skala=300, kuat=.15, jarak=.001, detail=3, kasar=.6, koord="Object", regang=(1, 1, 1)):   # tonjolan halus: kain, pori, karet
    t = m.node_tree; b = t.nodes["Principled BSDF"]; n = t.nodes.new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = skala; n.inputs["Detail"].default_value = detail; n.inputs["Roughness"].default_value = kasar
    c = t.nodes.new("ShaderNodeTexCoord"); mp = t.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = regang; u = t.nodes.new("ShaderNodeBump"); u.inputs["Strength"].default_value = kuat; u.inputs["Distance"].default_value = jarak
    t.links.new(c.outputs[koord], mp.inputs[0]); t.links.new(mp.outputs[0], n.inputs["Vector"]); t.links.new(n.outputs[0], u.inputs["Height"]); lama = b.inputs["Normal"].links
    if lama: t.links.new(lama[0].from_socket, u.inputs["Normal"])
    t.links.new(u.outputs[0], b.inputs["Normal"]); return m

def kulit(nama, tekstur, tona):
    m = bahan(nama, (.6, .4, .3),   .50, Subsurface_Weight=.10, Subsurface_Scale=.012, Specular_IOR_Level=.45, Coat_Weight=.12, Coat_Roughness=.25); t = m.node_tree; b = t.nodes["Principled BSDF"]; b.inputs["Subsurface Radius"].default_value = (1, .35, .2)
    i = t.nodes.new("ShaderNodeTexImage"); i.image = bpy.data.images.load(tekstur, check_existing=True); x = t.nodes.new("ShaderNodeMix"); x.data_type = "RGBA"; x.blend_type = "MULTIPLY"; x.inputs[0].default_value = 1; x.inputs[7].default_value = (*tona, 1)
    t.links.new(i.outputs[0], x.inputs[6]); t.links.new(x.outputs[2], b.inputs["Base Color"]); return benjol(m, 900, .10, .0004)

class Orang:
    def __init__(self, nama, macro, tona, tekstur, tinggi_mata=None):
        self.nama = nama; V = _V.copy()
        for n, w in macro.items(): V += w * T(n)
        self.V = V; self.P = S(V); dasar = self.P[_FV[_FM == 0]].reshape(-1, 3)[:, 2].min(); self.P[:, 2] -= dasar; self.dasar = dasar
        self.jt = {k: self.P[v].mean(0) for k, v in RIG["joints"].items()}
        self.ek = {n: S(sum(w * T(UNIT + u) for u, w in d.items())) for n, d in EKSPRESI.items()}
        self.koleksi = bpy.data.collections.new(nama); bpy.context.scene.collection.children.link(self.koleksi); self._tulang()
        self.mk = kulit(nama + "_kulit", tekstur, tona)
    def _tulang(self):
        a = bpy.data.armatures.new(self.nama + "_rig"); self.rig = o = bpy.data.objects.new(self.nama + "_rig", a); self.koleksi.objects.link(o); bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode="EDIT")
        for n, b in RIG["bones"].items():
            e = a.edit_bones.new(n); e.head = self.jt[b["head"]]; e.tail = self.jt[b["tail"]]
            if (e.tail - e.head).length < 1e-4: e.tail = e.head + Vector((0, 0, .01))
        for n, b in RIG["bones"].items():
            if b["parent"]: a.edit_bones[n].parent = a.edit_bones[b["parent"]]
        for e in a.edit_bones: e.align_roll(Vector((0, -1, 0)) if abs(e.vector.normalized().y) < .9 else Vector((0, 0, 1)))
        bpy.ops.object.mode_set(mode="OBJECT"); o.hide_render = True
        for p in o.pose.bones: p.rotation_mode = "QUATERNION"
    def jaring(self, nama, P, F, bobot, bahan_, uv=None, ek=None, halus=1, ikut=True):
        me = bpy.data.meshes.new(self.nama + "_" + nama); me.from_pydata(P.tolist(), [], F.tolist() if isinstance(F, np.ndarray) else F); o = bpy.data.objects.new(me.name, me); self.koleksi.objects.link(o)
        if uv is not None: l = me.uv_layers.new(name="UVMap"); l.data.foreach_set("uv", np.asarray(uv, float).ravel())
        me.materials.append(bahan_); me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        g = {}
        for i, (ix, w) in enumerate(bobot):
            for a, b in zip(ix, w):
                if b > 0: g.setdefault(a, []).append((i, float(b)))
        for n, L in g.items():
            vg = o.vertex_groups.new(name=n)
            for i, w in L: vg.add([i], w, "ADD")
        if ek:
            o.shape_key_add(name="Basis")
            for n, d in ek.items():
                if np.abs(d).max() > 1e-5: k = o.shape_key_add(name=n); k.data.foreach_set("co", (P + d).ravel()); k.value = 0
        if ikut: md = o.modifiers.new("Rig", "ARMATURE"); md.object = self.rig; o.parent = self.rig
        if halus: s = o.modifiers.new("Halus", "SUBSURF"); s.levels = 0; s.render_levels = halus
        me.update(); return o
    def bobot(self, idx): return [([_BN[i] for i in _SI[v]], _SW[v]) for v in idx]
    def kelompok(self, nama, grup, bahan_, pilih=None, geser=0., halus=1, ek=True, ubah=None, lembut=0, tepi=None):
        """Ambil sebagian muka model dasar. pilih(P_tengah)->bool; geser = dorong keluar sepanjang normal (baju)."""
        k = np.isin(_FM, [_MAT.index(g) for g in ([grup] if isinstance(grup, str) else grup)]); F, U = _FV[k], _FU[k]; C = self.P[F].mean(1)
        if pilih is not None: q = pilih(C); F, U = F[q], U[q]
        ix = np.unique(F); bal = -np.ones(len(self.P), int); bal[ix] = np.arange(len(ix)); P = self.P[ix].copy(); G = bal[F]
        if geser or ubah is not None:
            n = np.zeros_like(P); a = np.cross(P[G[:, 2]] - P[G[:, 0]], P[G[:, 3]] - P[G[:, 1]]); [np.add.at(n, G[:, j], a) for j in range(4)]; n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12; P = P + n * geser
            if lembut:                             # ratakan lekuk tubuh supaya jadi kain, lalu pastikan tetap di luar kulit
                E = np.unique(np.sort(np.concatenate([G[:, [0, 1]], G[:, [1, 2]], G[:, [2, 3]], G[:, [3, 0]]]), 1), axis=0); d = np.bincount(E.ravel(), minlength=len(P))[:, None]; P0 = self.P[ix]
                for _ in range(lembut):
                    m = np.zeros_like(P); np.add.at(m, E[:, 0], P[E[:, 1]]); np.add.at(m, E[:, 1], P[E[:, 0]]); P = .4 * P + .6 * m / np.maximum(d, 1); t = ((P - P0) * n).sum(1, keepdims=True); P += n * np.maximum(0, geser * .7 - t)
            if tepi is not None: P = tepi(P, G)
            if ubah is not None: P = ubah(P, n)
        o = self.jaring(nama, P, G, self.bobot(ix), bahan_, _UV[U].reshape(-1, 2), {n: d[ix] for n, d in self.ek.items()} if ek else None, halus); o["ix"] = ix.tolist(); return o
    def proksi(self, jalur, bahan_, halus=0, nama=None, hanya=None):
        d = J(f"public/data/proxies/{jalur}/{jalur.split('/')[-1]}.json"); md = d["metadata"]; R = np.array(d["ref_vIdxs"]).reshape(-1, 3); W = np.array(d["weights"], float).reshape(-1, 3); O = np.array(d["offsets"], float).reshape(-1, 3)
        sk = np.ones(3)
        for i, a in enumerate("xyz"):
            q = md.get(a + "_scale") or md.get("scale", {}).get(a) if isinstance(md.get("scale", None), dict) else md.get(a + "_scale")
            if q: sk[i] = abs(self.V[int(q[0]), i] - self.V[int(q[1]), i]) / float(q[2])
        pas = lambda X: (X[R] * W[..., None]).sum(1); P = S(pas(self.V) + O * sk); P[:, 2] -= self.dasar
        f = d["faces"]; F, U, uvs = [], [], np.array(d["uvs"][0], float).reshape(-1, 2); i = 0
        while i < len(f):
            t = f[i]; n = 4 if t & 1 else 3; i += 1; v = f[i:i+n]; i += n
            if t & 2: i += 1
            if t & 4: i += 1
            u = f[i:i+n] if t & 8 else [0]*n; i += n if t & 8 else 0
            if t & 16: i += 1
            if t & 32: i += n
            F.append(v); U += [uvs[x] for x in u]
        b = []
        for r, w in zip(R, W):
            g = {}
            for v, a in zip(r, w):
                for s_, z in zip(_SI[v], _SW[v]): g[_BN[s_]] = g.get(_BN[s_], 0) + a * z
            b.append((list(g), list(g.values())))
        return self.jaring(nama or jalur.split("/")[-1], P, F, b, bahan_, np.array(U), {n: (d_[R] * W[..., None]).sum(1) for n, d_ in self.ek.items() if hanya is None or n in hanya}, halus)
    # ---- gerak ----
    def ekspresi(self, frame=None, **k):
        for o in self.koleksi.objects:
            if o.type == "MESH" and o.data.shape_keys:
                for n, v in k.items():
                    q = o.data.shape_keys.key_blocks.get(n)
                    if q: q.value = v; frame is not None and q.keyframe_insert("value", frame=frame)
    def dunia(self, n): return self.rig.matrix_world @ self.rig.pose.bones[n].matrix
    def arahkan(self, n, ke, putar=0.):
        """Putar tulang n supaya sumbunya menuju titik `ke` (ruang rig), puntiran minimum + putar (derajat)."""
        p = self.rig.pose.bones[n]; bpy.context.view_layer.update(); M = p.matrix.copy(); a = (M.to_3x3() @ Vector((0, 1, 0))).normalized(); b = (Vector(ke) - M.translation).normalized()
        R = Quaternion(b, np.radians(putar)) @ a.rotation_difference(b); X = (R.to_matrix() @ M.to_3x3()).to_4x4(); X.translation = M.translation; p.matrix = X; p.scale = (1, 1, 1); bpy.context.view_layer.update()
    def anggota(self, sisi, jenis, ke, kutub, putar=0.):
        """IK dua ruas (tangan/kaki) ke titik `ke`, siku/lutut mengarah ke `kutub`. Ruas puntir ikut lurus."""
        a, a2, b, b2, u = (("upperarm01", "upperarm02", "lowerarm01", "lowerarm02", "wrist") if jenis == "tangan" else ("upperleg01", "upperleg02", "lowerleg01", "lowerleg02", "foot")); B = self.rig.pose.bones; bpy.context.view_layer.update()
        for n in (a2, b2): B[f"{n}.{sisi}"].rotation_quaternion = (1, 0, 0, 0)
        H, K, U = (self.rig.data.bones[f"{n}.{sisi}"].head_local for n in (a, b, u)); L1, L2 = (K - H).length, (U - K).length; A = B[f"{a}.{sisi}"].matrix.translation.copy(); d = Vector(ke) - A; D = min(d.length, (L1 + L2) * .9995); d.normalize()
        c = (L1*L1 + D*D - L2*L2) / (2*L1*D); s = max(0, 1 - c*c) ** .5; q = Vector(kutub) - A; q = (q - d * q.dot(d)).normalized(); E = A + d * L1 * c + q * L1 * s
        self._ruas(f"{a}.{sisi}", f"{b}.{sisi}", E); self._ruas(f"{b}.{sisi}", f"{u}.{sisi}", A + d * D, putar); return E
    def _ruas(self, n, ujung, ke, putar=0.):   # arahkan memakai titik ujung ruas gabungan, bukan ekor tulang puntir
        B = self.rig.pose.bones; bpy.context.view_layer.update(); p = B[n]; M = p.matrix.copy(); a = (B[ujung].matrix.translation - M.translation).normalized(); b = (Vector(ke) - M.translation).normalized(); R = Quaternion(b, np.radians(putar)) @ a.rotation_difference(b)
        X = (R.to_matrix() @ M.to_3x3()).to_4x4(); X.translation = M.translation; p.matrix = X; p.scale = (1, 1, 1); bpy.context.view_layer.update()
    def putar(self, n, x=0., y=0., z=0.):     # derajat, sumbu ruang rig (x kanan-kiri, y depan-belakang, z tegak)
        p = self.rig.pose.bones[n]; bpy.context.view_layer.update(); M = p.matrix.copy(); R = Matrix.Rotation(np.radians(z), 3, "Z") @ Matrix.Rotation(np.radians(y), 3, "Y") @ Matrix.Rotation(np.radians(x), 3, "X"); X = (R @ M.to_3x3()).to_4x4(); X.translation = M.translation; p.matrix = X; p.scale = (1, 1, 1)
    def jari(self, sisi, tekuk, jempol=20):
        for f in range(2, 6):
            for r, k in ((1, 1.), (2, 1.15), (3, .8)):
                p = self.rig.pose.bones[f"finger{f}-{r}.{sisi}"]; ax = self._sumbu_jari(sisi); q = Quaternion(p.bone.matrix_local.to_3x3().inverted() @ ax, np.radians(tekuk[f-2] * k)); p.rotation_quaternion = q
        for r in (2, 3): p = self.rig.pose.bones[f"finger1-{r}.{sisi}"]; p.rotation_quaternion = Quaternion(p.bone.matrix_local.to_3x3().inverted() @ self._sumbu_jari(sisi), np.radians(jempol))
    def _sumbu_jari(self, sisi):
        b = self.rig.data.bones; v = (b[f"finger5-1.{sisi}"].head_local - b[f"finger2-1.{sisi}"].head_local).normalized(); return v if sisi == "L" else -v
    def nol(self):
        for p in self.rig.pose.bones: p.rotation_quaternion = (1, 0, 0, 0); p.location = (0, 0, 0); p.scale = (1, 1, 1)
        bpy.context.view_layer.update()
    def kunci(self, frame, tulang=None):
        for p in self.rig.pose.bones:
            if tulang is None or p.name in tulang: p.keyframe_insert("rotation_quaternion", frame=frame); p.name == "root" and p.keyframe_insert("location", frame=frame)

# ---- perlengkapan ----
def rambut(o, tengah_atas, n=9000, panjang=.007, warna=(.006, .005, .005), pilih=None, sd=1, tebal=.00009, arah=(0, .4, .2)):
    """Rambut cepak: helai kurva pendek di kulit kepala, menempel pada tulang kepala."""
    r = np.random.default_rng(sd); k = np.isin(_FM, [0]); F = _FV[k]; C = o.P[F].mean(1); F = F[pilih(C)]; Q = o.P[F]; ar = np.linalg.norm(np.cross(Q[:, 1] - Q[:, 0], Q[:, 3] - Q[:, 0]), axis=1); f = r.choice(len(F), n, p=ar / ar.sum()); a, b = r.random((2, n, 1)); X = (1-a)*(1-b)*Q[f, 0] + a*(1-b)*Q[f, 1] + a*b*Q[f, 2] + (1-a)*b*Q[f, 3]
    N = np.cross(Q[f, 2] - Q[f, 0], Q[f, 3] - Q[f, 1]); N /= np.linalg.norm(N, axis=1, keepdims=True); N *= np.sign((N * (X - tengah_atas)).sum(1, keepdims=True)); d = N + np.array(arah) + r.normal(0, .22, (n, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); L = panjang * r.uniform(.6, 1.15, (n, 1))
    pts = np.stack([X - N*.001, X + d*L*.5, X + d*L + np.array([0, .3, -.25])*L*.35], 1); c = bpy.data.hair_curves.new(o.nama + "_rambut"); c.add_curves([3]*n); c.position_data.foreach_set("vector", pts.ravel().astype(np.float32)); at = c.attributes.new("radius", "FLOAT", "POINT"); at.data.foreach_set("value", np.tile([tebal, tebal*.9, tebal*.3], n).astype(np.float32))
    m = bpy.data.materials.new(o.nama + "_rambut"); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); h = t.nodes.new("ShaderNodeBsdfHairPrincipled"); u = t.nodes.new("ShaderNodeOutputMaterial"); h.inputs["Color"].default_value = (*warna, 1); h.inputs["Roughness"].default_value = .35; t.links.new(h.outputs[0], u.inputs[0]); c.materials.append(m)
    b = bpy.data.objects.new(c.name, c); o.koleksi.objects.link(b); tempel(b, o, "head"); return b

def tempel(ob, o, tulang):
    ob.parent = o.rig; ob.parent_type = "BONE"; ob.parent_bone = tulang; B = o.rig.data.bones[tulang]; ob.matrix_parent_inverse = (B.matrix_local @ Matrix.Translation((0, B.length, 0))).inverted()

def hariri():
    o = Orang("Hariri", {"macrodetails/asian-male-young": 1, "macrodetails/universal-male-young-averagemuscle-averageweight": .75, "macrodetails/universal-male-young-maxmuscle-averageweight": .25}, (.66, .50, .40), os.path.join(MH, "public/data/skins/young_asian_male/textures/young_lightskinned_male_diffuse3.png")); j = o.jt
    lemen = bahan("kaus_hitam", (.009, .009, .011), .62, Specular_IOR_Level=.28); benjol(lemen, 9, .55, .012, 3, .5, regang=(1, 1, .5)); benjol(lemen, 1500, .2, .0005)
    leher = j[RIG["bones"]["neck01"]["head"]][2] + .012; siku = lambda C, a=.52: np.array([True]*len(C)); L, R = (j[f"upperarm01.{s}____head"] for s in "LR"); eL, eR = (j[f"lowerarm01.{s}____head"] for s in "LR")
    def lengan(C, batas):      # posisi sepanjang lengan atas 0..1
        q = np.full(len(C), -1.)
        for A, E, s in ((L, eL, 1), (R, eR, -1)): d = E - A; t = ((C - A) @ d) / (d @ d); m = (C[:, 0] * s > A[0] * s - .01); q = np.where(m, t, q)
        return q < batas
    pinggang = j["upperleg01.L____head"][2]
    o.kelompok("badan", "body", o.mk); leh = j["neck01____head"]; miring = lambda P: leh[2] + .038 + (P[:, 1] - leh[1]) * .42; o.kelompok("kaus", "body", lemen, lambda C: (C[:, 2] < miring(C) + .012) & (C[:, 2] > pinggang - .04) & lengan(C, .80), .0075, ek=False, lembut=10, tepi=lambda P, G: tepi_leher(P, G, miring, leh)); cel = bahan("celana_hitam", (.010, .011, .014), .5); benjol(cel, 16, .5, .012, 4)
    lutut = j["lowerleg01.L____head"][2]; o.kelompok("celana", "helper-tights", cel, lambda C: (C[:, 2] < pinggang - .01) & (C[:, 2] > lutut + .05) & (abs(C[:, 0]) < .26), .008, ek=False); wajah(o)
    kp = j["head____tail"]; pus = (j["head____head"] + kp) / 2; telinga = pus[1]
    def kulitkepala(C):
        y, z = C[:, 1] - pus[1], C[:, 2] - pus[2]; return (C[:, 2] > pus[2] - .035) & (z > np.interp(y, [-.115, -.095, -.07, -.045, -.02, .0, .03, .09], [.038, .032, .020, -.002, -.016, -.030, -.046, -.064])) & ~((abs(C[:, 0]) > .073) & (z < .03) & (abs(y - .012) < .03))
    o.pus = pus; o.kelompok('alas_rambut', 'body', bahan('alas_rambut', (.020, .015, .013), 1., Specular_IOR_Level=0.), lambda C: kulitkepala(C + np.array([0, -.004, -.005])) & kulitkepala(C), .0012, ek=False); rambut(o, pus, 30000, .017, pilih=kulitkepala, tebal=.00019, arah=(.10, -.25, .35)); return o

def uka():
    o = Orang("Uka", {"macrodetails/asian-female-young": 1, "macrodetails/universal-female-young-averagemuscle-averageweight": 1}, (.80, .64, .54), os.path.join(MH, "public/data/skins/young_asian_female/textures/young_lightskinned_female_diffuse3.png")); j = o.jt; o.pus = (j["head____head"] + j["head____tail"]) / 2
    me_ = (j["eye.L____head"] + j["eye.R____head"]) / 2; x, dz = abs(o.P[:, 0]), abs(o.P[:, 2] - me_[2] + .015); telinga = np.clip((x - .062) / .006, 0, 1) * np.clip((.060 - dz) / .012, 0, 1) * (o.P[:, 1] > me_[1] + .045); o.P[:, 0] -= np.sign(o.P[:, 0]) * telinga * np.maximum(0, x - .064) * .85          # telinga rata di balik tudung
    k = bahan("baju_renang", (.009, .009, .012), .55, Specular_IOR_Level=.32); benjol(k, 8, .7, .016, 3, .5, regang=(1, 1, .45)); benjol(k, 1400, .18, .0005); w = [j[f"wrist.{s}____head"] for s in "LR"]; ab = j["foot.L____head"][2] + .02; leher = j[RIG["bones"]["neck01"]["head"]][2] + .03
    o.kelompok("badan", "body", o.mk); ujung = lambda C: (np.linalg.norm(C - w[0], axis=1) > .03) & (np.linalg.norm(C - w[1], axis=1) > .03) & (abs(C[:, 0]) < abs(w[0][0]) + .004)
    o.kelompok("baju", "helper-tights", k, lambda C: (C[:, 2] < leher) & (C[:, 2] > ab) & ujung(C), .013, ek=False, lembut=14)
    pg = j["upperleg01.L____head"][2]; pinggul = lambda P: 1 + .10 * np.clip((pg + .22 - P[:, 2]) / .30, 0, 1) ** 1.2
    def tunik(P, n): q = P.copy(); s_ = pinggul(P)[:, None]; cy = P[:, 1:2].mean(); q[:, 0:1] = P[:, 0:1] * s_; q[:, 1:2] = cy + (P[:, 1:2] - cy) * s_; b = np.clip((abs(P[:, 0]) - .140) / .050, 0, 1) * np.clip((P[:, 2] - pg - .28) / .06, 0, 1); return q - n * (.024 * b * b * (3 - 2 * b))[:, None]          # tepi lengan menyatu ke baju dalam
    o.kelompok("tunik", "helper-tights", k, lambda C: (C[:, 2] < leher - .02) & (C[:, 2] > pg + .02) & (abs(C[:, 0]) < .205), .026, ek=False, lembut=70, ubah=tunik)
    o.kelompok("rok", "helper-skirt", k, lambda C: (C[:, 2] < pg + .16) & (C[:, 2] > pg - .24), .014, ek=False, lembut=20)
    mt = (j["eye.L____head"] + j["eye.R____head"]) / 2; leh = j["neck01____head"]
    oval = lambda C: ((C[:, 0] / .066) ** 2 + ((C[:, 2] - (mt[2] - .030)) / np.where(C[:, 2] > mt[2] - .030, .078, .081)) ** 2 < 1) & (C[:, 1] < mt[1] + .040)
    def jatuh(P, n):       # kain jatuh ke dada dan bahu
        q = P.copy(); b = np.clip((leh[2] + .05 - P[:, 2]) / .12, 0, 1)[:, None]; a = np.stack([P[:, 0], P[:, 1] - leh[1], 0 * P[:, 0]], 1); a /= np.linalg.norm(a, axis=1, keepdims=True) + 1e-9; return q + a * b * .016 + np.array([0, 0, .010]) * b
    o.kelompok("tudung", "body", k, lambda C: (C[:, 2] > leh[2] - .055) & (np.hypot(C[:, 0], C[:, 1] - leh[1]) < .165) & ~oval(C), .012, ek=False, lembut=45, ubah=jatuh); wajah(o); return o

GIGI = ([.80, .92, .96], [0, -.002, 0])      # rahang dirampingkan supaya gusi tidak menembus pipi
def mulut(o):
    g = bahan(o.nama + "_gigi", (.80, .76, .68), .22, Coat_Weight=.6, Coat_Roughness=.08); q = o.proksi("teeth/Teeth_Base", g, 0, "gigi", {"buka": 1., "tawa": 1.}); P = np.array([v.co for v in q.data.vertices]); tg = P.mean(0); f = lambda X: tg + (X - tg) * GIGI[0] + GIGI[1]; q.data.vertices.foreach_set("co", f(P).ravel()); [k.data.foreach_set("co", f(np.array([v.co for v in k.data])).ravel()) for k in q.data.shape_keys.key_blocks]; o.kelompok("lidah", "helper-tongue", bahan(o.nama + "_lidah", (.42, .13, .12), .4, Coat_Weight=.4))

def tepi_leher(P, G, bidang, leh):      # titik tepi kerah ditarik tepat ke garis kerah
    E = np.sort(np.concatenate([G[:, [0, 1]], G[:, [1, 2]], G[:, [2, 3]], G[:, [3, 0]]]), 1); u, c = np.unique(E, axis=0, return_counts=True); t = np.unique(u[c == 1]); t = t[(P[t, 2] > leh[2] - .03) & (np.hypot(P[t, 0], P[t, 1] - leh[1]) < .12)]; P[t, 2] = bidang(P)[t]; return P

def wajah(o):
    mulut(o); e = bpy.data.materials.new(o.nama + "_mata"); e.use_nodes = True; t = e.node_tree; b = t.nodes["Principled BSDF"]; b.inputs["Roughness"].default_value = .08; b.inputs["Coat Weight"].default_value = 1; i = t.nodes.new("ShaderNodeTexImage"); i.image = bpy.data.images.load(os.path.join(MH, "public/data/proxies/eyes/HighPolyEyes/textures/brown_eye.png"), check_existing=True); t.links.new(i.outputs[0], b.inputs[0]); t.links.new(i.outputs[1], b.inputs["Alpha"]); o.proksi("eyes/HighPolyEyes", e, 1, "mata")
    for jalur, n in (("eyebrows/eyebrow010" if o.nama == "Hariri" else "eyebrows/eyebrow001", "alis"), ("eyelashes/" + sorted(os.listdir(os.path.join(MH, "public/data/proxies/eyelashes")))[0], "bulumata")):
        tx = os.path.join(MH, "public/data/proxies", jalur, "textures"); g = [x for x in sorted(os.listdir(tx)) if "diffuse" in x or x.endswith(".png")][0]; m = bahan(o.nama + n, (.01, .008, .007), .6); q = m.node_tree.nodes.new("ShaderNodeTexImage"); q.image = bpy.data.images.load(os.path.join(tx, g), check_existing=True); m.node_tree.links.new(q.outputs[1], m.node_tree.nodes["Principled BSDF"].inputs["Alpha"]); o.proksi(jalur, m, 0, n)

def kacamata(o, warna=(.05, .55, .42), warna2=(.03, .16, .60), karet=(.012, .012, .014), tarik=None, di_dahi=False):
    """Kacamata renang: dua cangkang lensa cermin, bantalan karet, jembatan hidung, tali mengelilingi kepala. Shape key 'tarik' = tali kiri ditarik."""
    from mathutils.bvhtree import BVHTree
    j = o.jt; k = np.isin(_FM, [0]); tudung = [x for x in o.koleksi.objects if x.name.endswith("_tudung")]; pohon = BVHTree.FromPolygons(o.P.tolist(), _FV[k].tolist())
    if tudung: d = tudung[0].data; ptd = BVHTree.FromPolygons([v.co[:] for v in d.vertices], [p.vertices[:] for p in d.polygons])
    mt = {s: j[f"eye.{s}____head"] + (np.array([0, .012 if tudung else .016, .066 if tudung else .056]) if di_dahi else 0) for s in "LR"}; tg = (mt["L"] + mt["R"]) / 2; dasar_ = ptd if di_dahi and tudung else pohon; miring = .50 if di_dahi else .02; K = bahan(o.nama + "_karet", karet, .45); benjol(K, 700, .1, .0004); hasil = []
    L = bpy.data.materials.new(o.nama + "_lensa"); L.use_nodes = True; t = L.node_tree; b = t.nodes["Principled BSDF"]; b.inputs["Metallic"].default_value = .85; b.inputs["Roughness"].default_value = .06; b.inputs["Coat Weight"].default_value = 1; lw = t.nodes.new("ShaderNodeLayerWeight"); lw.inputs[0].default_value = .45; r = t.nodes.new("ShaderNodeValToRGB"); r.color_ramp.elements[0].color = (*warna, 1); r.color_ramp.elements[1].color = (.35, .10, .55, 1); e = r.color_ramp.elements.new(.45); e.color = (*warna2, 1); t.links.new(lw.outputs[1], r.inputs[0]); t.links.new(r.outputs[0], b.inputs["Base Color"])
    for s, q in (("L", 1), ("R", -1)):
        c = mt[s]; nx = Vector((q * .30, -1, miring)).normalized(); ux = Vector((0, 0, 1)).cross(nx).normalized(); uz = nx.cross(ux); n = 40; V, F = [], []
        cin = [(1.16, None, 0), (1.17, .006, 0), (1.08, .010, 0), (1.02, .0105, 0), (.90, .0125, 1), (.62, .0148, 1), (.30, .0160, 1)]
        def lingkar(sk, a): x = .0265 * np.sign(np.cos(a)) * abs(np.cos(a)) ** .82; z = .0185 * np.sign(np.sin(a)) * abs(np.sin(a)) ** .86 * (1 + .12 * q * np.cos(a)); return x * sk, z * sk
        muka = c[1] - .022
        for sk, h, _ in cin:
            for i in range(n):
                x, z = lingkar(sk, 2 * np.pi * i / n); p = Vector((c[0], muka, c[2])) + ux * x + uz * z + nx * (h or 0) + Vector((q * .004, 0, 0))
                if h is None: hit = dasar_.ray_cast(p + nx * .06, -nx); p = hit[0] + nx * .0005 if hit[0] and (hit[0] - p).length < .035 else p - nx * .008
                V.append(p)
        V.append(Vector((c[0] + q * .004, muka, c[2])) + nx * .0163); m = len(cin)
        for a in range(m - 1):
            for i in range(n): F.append((a*n+i, a*n+(i+1) % n, (a+1)*n+(i+1) % n, (a+1)*n+i))
        for i in range(n): F.append(((m-1)*n+i, (m-1)*n+(i+1) % n, len(V)-1))
        me = bpy.data.meshes.new(f"{o.nama}_lensa_{s}"); me.from_pydata([v[:] for v in V], [], F); me.materials.append(K); me.materials.append(L); me.polygons.foreach_set("material_index", [1 if (f[0] // n >= 3) else 0 for f in F]); me.polygons.foreach_set("use_smooth", [True]*len(F)); ob = bpy.data.objects.new(me.name, me); o.koleksi.objects.link(ob); hasil.append(ob)
    def pita(nama, jalur, lebar, tebal, key=None):
        V, F = [], []; n = len(jalur)
        def isi(J_):
            out = []
            for i, (p, nn) in enumerate(J_):
                a = Vector(J_[min(i+1, n-1)][0]) - Vector(J_[max(i-1, 0)][0]); a.normalize(); nn = Vector(nn); nn = (nn - a * nn.dot(a)).normalized(); up = a.cross(nn); w = lebar(i / (n-1)) / 2
                out += [Vector(p) + up*w, Vector(p) + nn*tebal + up*w*.86, Vector(p) + nn*tebal - up*w*.86, Vector(p) - up*w]
            return out
        V = isi(jalur)
        for i in range(n - 1): F += [(i*4+a, i*4+(a+1) % 4, i*4+4+(a+1) % 4, i*4+4+a) for a in range(4)]
        me = bpy.data.meshes.new(o.nama + "_" + nama); me.from_pydata([v[:] for v in V], [], F); me.materials.append(K); me.polygons.foreach_set("use_smooth", [True]*len(F)); ob = bpy.data.objects.new(me.name, me); o.koleksi.objects.link(ob)
        if key: ob.shape_key_add(name="Basis"); sk = ob.shape_key_add(name="tarik"); sk.data.foreach_set("co", np.array([v[:] for v in isi(key)]).ravel()); sk.value = 0
        s_ = ob.modifiers.new("h", "SUBSURF"); s_.render_levels = 1; s_.levels = 0; hasil.append(ob); return ob
    jb = [((x, mt["L"][1] - .0335 + 6 * x * x, mt["L"][2] + .004 - 5*x*x), (0, -1, .25)) for x in np.linspace(-.0135, .0135, 9)]; pita("jembatan", jb, lambda u: .0075, .003)
    J_, T_ = [], []; N = 72
    for i in range(N):       # dari sisi luar lensa kiri, ke belakang kepala, ke lensa kanan
        a = np.radians(lerp(33, 327, i / (N-1))); ar = Vector((np.sin(a), -np.cos(a), 0)); z = tg[2] + (-.040 if di_dahi else .030) * np.sin(np.clip((a - .6) / 1.2, 0, 1) * np.pi / 2) * np.clip((2*np.pi - .6 - a) / 1.2, 0, 1); pus = Vector((0, o.pus[1] - .005, z)); tepi = min(i, N-1-i)
        hit = (ptd if tudung and (tepi > 5 or di_dahi) else pohon).ray_cast(pus + ar * .25, -ar); p = hit[0] if hit[0] else pus + ar * .09; p = Vector(p) + ar * .0022
        if tepi < 6: q = 1 if i < N/2 else -1; s = "L" if q > 0 else "R"; ujung = Vector((mt[s][0] + q * .0325, mt[s][1] - .019, mt[s][2])); w = 1 - tepi / 6; p = ujung * w + p * (1 - w)
        J_.append((p[:], ar[:])); 
    ix = min(range(N // 2), key=lambda i: abs(J_[i][0][1] - tg[1] - .030)); o.jepit = {"L": Vector(J_[ix][0]) - Vector(tg)}; iy = min(range(N // 2, N), key=lambda i: abs(J_[i][0][1] - tg[1] - .004)); o.jepit["R"] = Vector(J_[iy][0]) - Vector(tg)
    T_ = [((Vector(p) + Vector(TARIK) * np.exp(-abs((i - ix) / (3.2 if i < ix else 6.5)) ** 1.25))[:], a) for i, (p, a) in enumerate(J_)]
    pita("tali", J_, lambda u: .0115 if .06 < u < .94 else .008, .0024, T_)
    for ob in hasil: tempel(ob, o, "head")
    o.kaca = hasil; return hasil

TARIK = (.052, .010, -.006)      # sejauh ini tali kiri ditarik menjauhi pelipis (meter)
lerp = lambda a, b, t: a + (b - a) * t
