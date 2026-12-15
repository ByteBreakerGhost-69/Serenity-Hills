"""
Vegetasi realistis untuk web dari model CC0 Poly Haven + palem prosedural.

Model asli (1–1,6 juta segitiga per pohon) tidak mungkin dipakai langsung di browser. Skrip ini:
  - memisahkan kayu & daun, menyederhanakan batang/cabang (decimate),
  - menyisakan sebagian kecil helai daun lalu memperbesarnya di sekitar titik tengahnya sendiri,
    sehingga siluet & kepadatan tajuk tetap terbaca dengan jumlah segitiga yang kecil,
  - membuat dua tingkat detail (LOD0 dekat, LOD1 sedang),
  - membangun palem kelapa dari kurva (batang beruas + pelepah dengan anak daun menyirip),
  - menormalkan semua model: dasar di y=0, tinggi = 1 (skala per instance di three.js).

Keluaran: <out>/tree_a.glb, tree_b.glb, palm.glb, shrub.glb (node: <jenis>_lod0/_lod1, sub-mesh per material).
Pemakaian: blender -b --factory-startup -P scripts/blender/build_vegetation.py -- <model_dir> <out_dir>
"""
import bpy
import bmesh
import math
import os
import random
import sys
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
SRC, OUT = os.path.abspath(argv[0]), os.path.abspath(argv[1])
os.makedirs(OUT, exist_ok=True)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def import_gltf(name):
    folder = os.path.join(SRC, name)
    f = [x for x in os.listdir(folder) if x.endswith(".gltf")][0]
    bpy.ops.import_scene.gltf(filepath=os.path.join(folder, f))
    return [o for o in bpy.context.scene.objects if o.type == "MESH"]


def tri_count(ob):
    ob.data.calc_loop_triangles()
    return len(ob.data.loop_triangles)


def apply_mods(ob):
    bpy.context.view_layer.objects.active = ob
    for m in list(ob.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)


def decimate_to(ob, target):
    n = tri_count(ob)
    if n <= target:
        return
    mod = ob.modifiers.new("dec", "DECIMATE")
    mod.ratio = max(0.002, target / n)
    apply_mods(ob)


def thin_islands(ob, rules, seed):
    """rules: {indeks material: (keep, grow)}. Per pulau mesh (helai daun / ranting): simpan dengan peluang
    `keep`, perbesar `grow` kali di titik tengahnya sendiri; sisanya dihapus. Material lain tidak disentuh."""
    rng = random.Random(seed)
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bm.faces.ensure_lookup_table()
    delete = []
    for mi, (keep, grow) in rules.items():
        faces = {f for f in bm.faces if f.material_index == mi}
        seen = set()
        for f in faces:
            if f in seen:
                continue
            island, stack = [], [f]
            seen.add(f)
            while stack:
                cur = stack.pop()
                island.append(cur)
                for e in cur.edges:
                    for nb in e.link_faces:
                        if nb not in seen and nb in faces:
                            seen.add(nb)
                            stack.append(nb)
            if rng.random() < keep:
                if grow != 1:
                    verts = {v for fc in island for v in fc.verts}
                    c = sum((v.co for v in verts), Vector()) / len(verts)
                    for v in verts:
                        v.co = c + (v.co - c) * grow
            else:
                delete.extend(island)
    bmesh.ops.delete(bm, geom=delete, context="FACES")
    bm.to_mesh(ob.data)
    bm.free()


def normalize(objs):
    """Dasar di z=0, pusat xy di 0, tinggi total = 1 (Blender Z-up → glTF Y-up)."""
    mn = Vector((1e9, 1e9, 1e9))
    mx = Vector((-1e9, -1e9, -1e9))
    for o in objs:
        for c in o.bound_box:
            w = o.matrix_world @ Vector(c)
            mn = Vector(map(min, mn, w))
            mx = Vector(map(max, mx, w))
    h = mx.z - mn.z
    off = Vector(((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, mn.z))
    for o in objs:
        o.location = (o.location - off) / h
        o.scale = o.scale / h
    bpy.context.view_layer.update()
    for o in objs:
        bpy.context.view_layer.objects.active = o
        o.select_set(True)
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)


def export(path, objs):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=path, export_format="GLB", use_selection=True, export_apply=True, export_yup=True,
        export_cameras=False, export_lights=False, export_animations=False,
    )


def mat_kind(name):
    return "leaves" if name.endswith("_leaves") else "twigs" if name.endswith("_branches") else "bark"


def leaf_faces_centers(ob, leaf_idx):
    me = ob.data
    return [ob.matrix_world @ p.center for p in me.polygons if p.material_index == leaf_idx]


def bake_leaf_atlas(src, name, seed, radius=0.45, res=512):
    """Render segerombol daun asli (albedo, latar transparan) menjadi tekstur kartu daun."""
    reset()
    (ob,) = import_gltf(src)
    leaf_idx = next(i for i, m in enumerate(ob.data.materials) if mat_kind(m.name) == "leaves")
    centers = leaf_faces_centers(ob, leaf_idx)
    rng = random.Random(seed)
    top = max(c.z for c in centers)
    pick = rng.choice([c for c in centers if c.z > top * 0.75])
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    keep_r2 = radius * radius
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index != leaf_idx or (f.calc_center_median() - pick).length_squared > keep_r2], context="FACES")
    for v in bm.verts:
        v.co -= pick
    bm.to_mesh(ob.data)
    bm.free()
    ob.location = (0, 0, 0)
    # material: albedo murni (emisi) agar pencahayaan dilakukan three.js, bukan dipanggang
    mat = ob.data.materials[leaf_idx]
    nt = mat.node_tree
    tex = next(n for n in nt.nodes if n.type == "TEX_IMAGE" and "diff" in n.image.name)
    em = nt.nodes.new("ShaderNodeEmission")
    nt.links.new(tex.outputs["Color"], em.inputs["Color"])
    out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    nt.links.new(em.outputs[0], out.inputs["Surface"])
    sc = bpy.context.scene
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    sc.collection.objects.link(cam)
    sc.camera = cam
    cam.data.type = "ORTHO"
    cam.data.ortho_scale = radius * 2
    cam.location = (0, -3, 0)
    cam.rotation_euler = (math.pi / 2, 0, 0)
    sc.render.engine = "BLENDER_EEVEE"
    sc.render.film_transparent = True
    sc.view_settings.view_transform = "Standard"
    sc.render.resolution_x = sc.render.resolution_y = res
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    path = os.path.join(OUT, f"{name}_cluster.png")
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print(f"[vegetation] atlas {name}: {os.path.exists(path)}")
    return path


def card_material(name, atlas):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    t = nt.nodes.new("ShaderNodeTexImage")
    t.image = bpy.data.images.load(atlas)
    nt.links.new(t.outputs["Color"], b.inputs["Base Color"])
    nt.links.new(t.outputs["Alpha"], b.inputs["Alpha"])
    b.inputs["Roughness"].default_value = 0.75
    return m


def leaf_cards(points, center, size, seed, mat, name):
    """Kartu daun bertekstur rombolan daun; normal diarahkan keluar dari pusat tajuk agar bayangan lembut."""
    rng = random.Random(seed)
    verts, faces, normals = [], [], []
    for p in points:
        out = (p - center)
        out = out.normalized() if out.length > 1e-4 else Vector((0, 0, 1))
        n = (out + Vector((rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(-0.6, 1))) * 0.7).normalized()
        t = n.orthogonal().normalized()
        t.rotate(__import__("mathutils").Quaternion(n, rng.uniform(0, math.tau)))
        bt = n.cross(t)
        s = size * rng.uniform(0.8, 1.2)
        o = len(verts)
        for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
            verts.append(p + t * (a * s / 2) + bt * (b * s / 2))
            normals.append(out)
        faces.append((o, o + 1, o + 2, o + 3))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    uv = me.uv_layers.new(name="UVMap")
    for poly in me.polygons:
        for k, li in enumerate(poly.loop_indices):
            uv.data[li].uv = ((0, 0), (1, 0), (1, 1), (0, 1))[k]
    me.normals_split_custom_set_from_vertices(normals)
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(mat)
    return ob


def mat_kind(name):
    return "leaves" if name.endswith("_leaves") else "twigs" if name.endswith("_branches") else "bark"


def build_tree(src, out_name, seed, lods, atlas, bush=False):
    """lods: [(kartu daun, ukuran kartu m, twig_keep, trunk_tris)]. bush=True: tanpa batang (tajuk jadi semak)."""
    results = []
    for lod, (cards, card_size, twig_keep, trunk_tris) in enumerate(lods):
        reset()
        (ob,) = import_gltf(src)
        kinds = [mat_kind(m.name) for m in ob.data.materials]
        leaf_idx = kinds.index("leaves")
        centers = leaf_faces_centers(ob, leaf_idx)
        rng = random.Random(seed + lod)
        pts = rng.sample(centers, min(cards, len(centers)))
        mid = sum(centers, Vector()) / len(centers)
        rules = {i: (0.0, 1.0) if k == "leaves" or (bush and k == "bark") else (twig_keep, 1.0) for i, k in enumerate(kinds) if k != "bark" or bush}
        thin_islands(ob, rules, seed)
        bpy.context.view_layer.objects.active = ob
        ob.select_set(True)
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.separate(type="MATERIAL")
        bpy.ops.object.mode_set(mode="OBJECT")
        for o in [o for o in bpy.context.scene.objects if o.type == "MESH" and not len(o.data.polygons)]:
            bpy.data.objects.remove(o)
        parts = [o for o in bpy.context.scene.objects if o.type == "MESH"]
        for o in parts:
            k = mat_kind(o.active_material.name)
            decimate_to(o, trunk_tris if k == "bark" else int(tri_count(o) * 0.3))
            o.name = f"{out_name}_lod{lod}_{k}"
        cards_ob = leaf_cards(pts, mid, card_size, seed, card_material(f"{out_name}_leafcard", atlas), f"{out_name}_lod{lod}_leaves")
        parts.append(cards_ob)
        normalize(parts)
        export(os.path.join(OUT, f"{out_name}_lod{lod}.glb"), parts)
        results.append((lod, sum(tri_count(o) for o in parts)))
    print(f"[vegetation] {out_name}: " + ", ".join(f"LOD{l} {t} tris" for l, t in results))


def flat_material(name, color, rough=0.8):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    return m


def build_palm(seed=3):
    """Kelapa: batang melengkung beruas, 14 pelepah menyirip dengan anak daun yang terkulai."""
    for lod, (fronds, leaflets, rings) in enumerate([(14, 34, 22), (10, 16, 10)]):
        reset()
        rng = random.Random(seed)
        H = 8.0
        trunk_mat = flat_material("palm_trunk", (0.30, 0.25, 0.20), 0.95)
        leaf_mat = flat_material("palm_leaves", (0.16, 0.26, 0.07), 0.7)
        # batang: tabung beruas dengan lengkung ringan
        bm = bmesh.new()
        seg = 9
        bend = lambda t: Vector((0.55 * t * t, 0.0, t * H))
        rings_v = []
        for i in range(rings + 1):
            t = i / rings
            r = 0.2 - 0.06 * t + (0.018 if i % 2 == 0 else 0)  # tonjolan bekas pelepah
            c = bend(t)
            ring = [bm.verts.new(c + Vector((math.cos(a) * r, math.sin(a) * r, 0)))
                    for a in (2 * math.pi * k / seg for k in range(seg))]
            rings_v.append(ring)
        for i in range(rings):
            for k in range(seg):
                bm.faces.new([rings_v[i][k], rings_v[i][(k + 1) % seg], rings_v[i + 1][(k + 1) % seg], rings_v[i + 1][k]])
        me = bpy.data.meshes.new("trunk")
        bm.to_mesh(me)
        bm.free()
        trunk = bpy.data.objects.new("palm_trunk", me)
        bpy.context.scene.collection.objects.link(trunk)
        trunk.data.materials.append(trunk_mat)
        for p in trunk.data.polygons:
            p.use_smooth = True
        # pelepah
        top = bend(1.0)
        bm = bmesh.new()
        for f in range(fronds):
            az = 2 * math.pi * f / fronds + rng.uniform(-0.15, 0.15)
            rise = rng.uniform(0.25, 0.85)  # pelepah muda lebih tegak
            length = rng.uniform(3.6, 4.6)
            d = Vector((math.cos(az), math.sin(az), 0))
            side = Vector((-d.y, d.x, 0))
            def rachis(t):
                return top + d * (t * length) + Vector((0, 0, rise * length * math.sin(t * 1.3) - 1.9 * t * t))
            # tulang daun (pita sempit)
            pts = [rachis(i / 10) for i in range(11)]
            for i in range(10):
                a, b = pts[i], pts[i + 1]
                w = 0.04 * (1 - i / 10) + 0.01
                bm.faces.new([bm.verts.new(a - side * w), bm.verts.new(b - side * w), bm.verts.new(b + side * w), bm.verts.new(a + side * w)])
            # anak daun menyirip di kedua sisi
            for j in range(leaflets):
                t = 0.08 + 0.9 * j / leaflets
                base = rachis(t)
                ll = 1.05 * math.sin(math.pi * min(1.0, t * 1.05)) * rng.uniform(0.85, 1.1) + 0.15
                for s in (-1, 1):
                    out = (side * s * 0.9 + d * 0.45).normalized()
                    droop = Vector((0, 0, -0.55 * ll))
                    tip = base + out * ll + droop
                    mid = base + out * (ll * 0.5) + droop * 0.3 + Vector((0, 0, 0.04))
                    wv = d * 0.05 * (1 - t * 0.4)
                    v0, v1 = bm.verts.new(base - wv), bm.verts.new(base + wv)
                    m0, m1 = bm.verts.new(mid - wv), bm.verts.new(mid + wv)
                    vt = bm.verts.new(tip)
                    bm.faces.new([v0, m0, m1, v1])
                    bm.faces.new([m0, vt, m1])
        me = bpy.data.meshes.new("fronds")
        bm.to_mesh(me)
        bm.free()
        leaves = bpy.data.objects.new("palm_leaves", me)
        bpy.context.scene.collection.objects.link(leaves)
        leaves.data.materials.append(leaf_mat)
        normalize([trunk, leaves])
        trunk.name = f"palm_lod{lod}_bark"
        leaves.name = f"palm_lod{lod}_leaves"
        export(os.path.join(OUT, f"palm_lod{lod}.glb"), [trunk, leaves])
        print(f"[vegetation] palm LOD{lod}: {tri_count(trunk) + tri_count(leaves)} tris")


def build_shrub():
    for lod, target in enumerate([1600, 400]):
        reset()
        obs = import_gltf("shrub_02")
        ob = max(obs, key=tri_count)  # satu semak dari baris semak
        for o in obs:
            if o is not ob:
                bpy.data.objects.remove(o)
        decimate_to(ob, target)
        normalize([ob])
        ob.name = f"shrub_lod{lod}_leaves"
        export(os.path.join(OUT, f"shrub_lod{lod}.glb"), [ob])
        print(f"[vegetation] shrub LOD{lod}: {tri_count(ob)} tris")


def build_impostor(name, res=384):
    """LOD2 untuk pohon jauh & kawasan: 2 bidang tegak bersilang + 1 bidang atas, bertekstur render LOD0."""
    reset()
    bpy.ops.import_scene.gltf(filepath=os.path.join(OUT, f"{name}_lod0.glb"))
    objs = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    mn = Vector((1e9, 1e9, 1e9))
    mx = Vector((-1e9, -1e9, -1e9))
    for o in objs:
        for c in o.bound_box:
            w = o.matrix_world @ Vector(c)
            mn = Vector(map(min, mn, w))
            mx = Vector(map(max, mx, w))
    size = max(mx.x - mn.x, mx.y - mn.y, mx.z - mn.z) * 1.04
    sc = bpy.context.scene
    sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
    sun.data.energy = 4.5
    sun.rotation_euler = (math.radians(40), 0, math.radians(30))
    sc.collection.objects.link(sun)
    world = bpy.data.worlds.new("w")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.62, 0.7, 0.78, 1)
    world.node_tree.nodes["Background"].inputs[1].default_value = 1.6
    sc.world = world
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    sc.collection.objects.link(cam)
    sc.camera = cam
    cam.data.type = "ORTHO"
    cam.data.ortho_scale = size
    sc.render.engine = "BLENDER_EEVEE"
    sc.render.film_transparent = True
    sc.view_settings.view_transform = "Standard"
    sc.render.resolution_x = sc.render.resolution_y = res
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    cz = (mn.z + mx.z) / 2
    shots = {}
    for view, loc, rot in (("side", (0, -10, cz), (math.pi / 2, 0, 0)), ("top", (0, 0, 10), (0, 0, 0))):
        cam.location = loc
        cam.rotation_euler = rot
        path = os.path.join(OUT, f"{name}_imp_{view}.png")
        sc.render.filepath = path
        bpy.ops.render.render(write_still=True)
        shots[view] = path
    reset()
    h = size / 2
    quads = {
        "side": [
            [(-h, 0, cz - h), (h, 0, cz - h), (h, 0, cz + h), (-h, 0, cz + h)],
            [(0, -h, cz - h), (0, h, cz - h), (0, h, cz + h), (0, -h, cz + h)],
        ],
        "top": [[(-h, -h, mx.z * 0.62), (h, -h, mx.z * 0.62), (h, h, mx.z * 0.62), (-h, h, mx.z * 0.62)]],
    }
    objs = []
    for view, qs in quads.items():
        verts = [v for q in qs for v in q]
        faces = [tuple(range(i * 4, i * 4 + 4)) for i in range(len(qs))]
        me = bpy.data.meshes.new(view)
        me.from_pydata(verts, [], faces)
        uv = me.uv_layers.new(name="UVMap")
        for poly in me.polygons:
            for k, li in enumerate(poly.loop_indices):
                uv.data[li].uv = ((0, 0), (1, 0), (1, 1), (0, 1))[k]
        me.normals_split_custom_set_from_vertices([(0, 0, 1)] * len(verts))
        ob = bpy.data.objects.new(f"{name}_lod2_{view}", me)
        sc = bpy.context.scene
        sc.collection.objects.link(ob)
        ob.data.materials.append(card_material(f"{name}_imp_{view}", shots[view]))
        objs.append(ob)
    export(os.path.join(OUT, f"{name}_lod2.glb"), objs)
    print(f"[vegetation] {name} LOD2 impostor")


atlas_a = bake_leaf_atlas("island_tree_01", "tree_a", 5)
atlas_b = bake_leaf_atlas("island_tree_02", "tree_b", 9)
TREE_LODS = [(900, 0.85, 0.025, 2200), (320, 1.25, 0.0, 600)]
build_tree("island_tree_01", "tree_a", 11, TREE_LODS, atlas_a)
build_tree("island_tree_02", "tree_b", 23, TREE_LODS, atlas_b)
build_tree("island_tree_02", "shrub", 31, [(700, 0.75, 0.0, 0), (240, 1.1, 0.0, 0)], atlas_b, bush=True)
build_palm()
for sp in ("tree_a", "tree_b", "palm", "shrub"):
    build_impostor(sp)
