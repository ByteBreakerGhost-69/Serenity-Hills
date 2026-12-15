"""
Pustaka furnitur villa: model CC0 Poly Haven (disederhanakan) + furnitur buatan skrip untuk benda yang
tidak tersedia di Poly Haven (tempat tidur, bak mandi, wastafel, dapur, lemari, meja kerja, sajadah).

Semua dalam meter, dasar di z=0, pusat di x=y=0, MUKA menghadap −Y Blender (= +Z three.js = depan villa).
Satu node per jenis furnitur; skala hanya dipakai untuk modul memanjang (kabinet dapur, lemari).
Pemakaian: blender -b --factory-startup -P scripts/blender/build_furniture.py -- <model_dir> <out.glb>
"""
import bpy
import bmesh
import math
import os
import sys
from mathutils import Matrix, Vector

argv = sys.argv[sys.argv.index("--") + 1:]
SRC, OUT = os.path.abspath(argv[0]), os.path.abspath(argv[1])
os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)

# id Poly Haven → (nama node, rotasi Z derajat agar muka menghadap −Y, target segitiga)
CC0 = {
    "modern_arm_chair_01": ("armchair", 0, 3500),
    "modern_coffee_table_01": ("coffee_table", 90, 2500),
    "dining_chair_02": ("dining_chair", 0, 2500),
    "side_table_01": ("nightstand", 0, 1500),
    "modern_wooden_cabinet": ("sideboard", 0, 3000),
    "outdoor_table_chair_set_01": ("outdoor_set", 90, 4000),
    "potted_plant_02": ("plant", 0, 4000),
}


def tri_count(ob):
    ob.data.calc_loop_triangles()
    return len(ob.data.loop_triangles)


def finish(ob, name, rot=0.0):
    """Terapkan transform, dasar di z=0, pusat xy di 0."""
    bpy.ops.object.select_all(action="DESELECT")
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    for m in list(ob.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)
    if rot:
        ob.data.transform(Matrix.Rotation(math.radians(rot), 4, "Z"))
    vs = [v.co for v in ob.data.vertices]
    mn = Vector((min(v.x for v in vs), min(v.y for v in vs), min(v.z for v in vs)))
    mx = Vector((max(v.x for v in vs), max(v.y for v in vs), max(v.z for v in vs)))
    off = Vector(((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, mn.z))
    for v in ob.data.vertices:
        v.co -= off
    ob.name = name
    ob.data.name = name
    print(f"[furniture] {name}: {tri_count(ob)} tris, {[round(mx[i] - mn[i], 2) for i in range(3)]} m")
    return ob


def import_cc0(pid, name, rot, target):
    folder = os.path.join(SRC, pid)
    f = [x for x in os.listdir(folder) if x.endswith(".gltf")][0]
    before = set(bpy.context.scene.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(folder, f))
    new = [o for o in bpy.context.scene.objects if o not in before]
    meshes = [o for o in new if o.type == "MESH"]
    bpy.ops.object.select_all(action="DESELECT")
    for o in meshes:
        o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    bpy.ops.object.parent_clear(type="CLEAR_KEEP_TRANSFORM")
    if len(meshes) > 1:
        bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    for o in new:
        try:
            if o != ob:
                bpy.data.objects.remove(o)
        except ReferenceError:
            pass  # sudah tergabung oleh join()
    n = tri_count(ob)
    if n > target:
        d = ob.modifiers.new("dec", "DECIMATE")
        d.ratio = target / n
    return finish(ob, name, rot)


MATS = {}


def mat(name, color, rough=0.6, metal=0.0):
    if name in MATS:
        return MATS[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    MATS[name] = m
    return m


class Builder:
    """Kumpulan kotak ber-bevel dengan material per kotak → satu objek."""

    def __init__(self, name):
        self.name = name
        self.bm = bmesh.new()
        self.mats = []

    def box(self, x0, y0, z0, x1, y1, z1, material):
        if material not in self.mats:
            self.mats.append(material)
        mi = self.mats.index(material)
        res = bmesh.ops.create_cube(self.bm, size=1.0)
        vs = res["verts"]
        for v in vs:
            v.co = Vector((x0 if v.co.x < 0 else x1, y0 if v.co.y < 0 else y1, z0 if v.co.z < 0 else z1))
        faces = {f for v in vs for f in v.link_faces}
        for f in faces:
            f.material_index = mi

    def build(self, bevel=0.012, segments=2, rot=0.0):
        me = bpy.data.meshes.new(self.name)
        self.bm.to_mesh(me)
        self.bm.free()
        ob = bpy.data.objects.new(self.name, me)
        bpy.context.scene.collection.objects.link(ob)
        for m in self.mats:
            ob.data.materials.append(m)
        b = ob.modifiers.new("bev", "BEVEL")
        b.width = bevel
        b.segments = segments
        b.limit_method = "ANGLE"
        for p in ob.data.polygons:
            p.use_smooth = True
        ob.data.set_sharp_from_angle(angle=math.radians(35))
        return finish(ob, self.name, rot)


WALNUT = mat("walnut", (0.20, 0.12, 0.07), 0.5)
OAK = mat("oak", (0.48, 0.34, 0.21), 0.55)
LINEN = mat("linen", (0.86, 0.84, 0.79), 0.95)
LINEN_DARK = mat("linen_taupe", (0.55, 0.50, 0.44), 0.95)
PORCELAIN = mat("porcelain", (0.93, 0.93, 0.92), 0.12)
STONE = mat("stone_top", (0.80, 0.78, 0.74), 0.25)
LACQUER = mat("lacquer_white", (0.88, 0.87, 0.84), 0.35)
METAL = mat("brushed_metal", (0.55, 0.55, 0.56), 0.3, 1.0)
RUG = mat("rug_green", (0.18, 0.30, 0.24), 1.0)
RUG_EDGE = mat("rug_gold", (0.62, 0.50, 0.30), 1.0)

# Tempat tidur king 2,0 × 2,15 m: rangka kayu, kasur, selimut terlipat, 4 bantal, headboard berpanel kain.
b = Builder("bed")
b.box(-1.0, -1.075, 0.0, 1.0, 1.075, 0.32, WALNUT)
b.box(-0.96, -1.03, 0.32, 0.96, 1.03, 0.56, LINEN)
b.box(-0.98, -1.05, 0.56, 0.98, 0.25, 0.62, LINEN_DARK)  # selimut
b.box(-0.99, -0.75, 0.62, 0.99, -0.45, 0.64, LINEN)  # lipatan
for px in (-0.68, -0.2, 0.22, 0.7):
    b.box(px - 0.24, 0.62, 0.56, px + 0.24, 0.96, 0.72 if abs(px) > 0.5 else 0.74, LINEN)
b.box(-1.05, 1.075, 0.0, 1.05, 1.17, 1.25, LINEN_DARK)  # headboard
b.box(-1.08, 1.17, 0.0, 1.08, 1.21, 1.3, WALNUT)
b.build(bevel=0.025, segments=3)

# Bak mandi lepas 1,7 × 0,8 m
b = Builder("bathtub")
b.box(-0.85, -0.4, 0.0, 0.85, 0.4, 0.58, PORCELAIN)
b.box(-0.75, -0.3, 0.18, 0.75, 0.3, 0.6, mat("water_dark", (0.6, 0.66, 0.66), 0.05))
b.box(0.55, 0.32, 0.58, 0.6, 0.38, 0.85, METAL)  # keran
b.build(bevel=0.06, segments=4)

# Meja wastafel 1,2 m: kabinet kayu, top batu, 2 wastafel, cermin
b = Builder("vanity")
b.box(-0.6, -0.27, 0.15, 0.6, 0.27, 0.82, OAK)
b.box(-0.62, -0.29, 0.82, 0.62, 0.29, 0.86, STONE)
for sx in (-0.3, 0.3):
    b.box(sx - 0.18, -0.15, 0.86, sx + 0.18, 0.15, 0.97, PORCELAIN)
    b.box(sx - 0.015, 0.19, 0.86, sx + 0.015, 0.23, 1.08, METAL)
b.box(-0.58, 0.27, 1.1, 0.58, 0.29, 1.9, mat("mirror", (0.85, 0.88, 0.9), 0.02, 1.0))
b.build(bevel=0.008)

# Modul kabinet dapur 1 m (diskalakan memanjang): kabinet bawah, top batu, backsplash
b = Builder("kitchen_run")
b.box(-0.5, -0.3, 0.1, 0.5, 0.3, 0.88, LACQUER)
b.box(-0.5, -0.32, 0.88, 0.5, 0.32, 0.92, STONE)
b.box(-0.5, 0.26, 0.92, 0.5, 0.32, 1.45, STONE)  # backsplash; kabinet atas dihilangkan agar terbaca dari atas
for sx in (-0.25, 0.25):
    b.box(sx - 0.2, -0.305, 0.75, sx + 0.2, -0.3, 0.77, METAL)  # handle
b.build(bevel=0.006)

# Pulau dapur 2,4 × 1,0 m dengan 3 bangku
b = Builder("kitchen_island")
b.box(-1.2, -0.5, 0.0, 1.2, 0.5, 0.88, WALNUT)
b.box(-1.25, -0.55, 0.88, 1.25, 0.55, 0.92, STONE)
for sx in (-0.75, 0.0, 0.75):
    b.box(sx - 0.2, -0.95, 0.0, sx + 0.2, -0.55, 0.62, OAK)
    b.box(sx - 0.2, -0.95, 0.62, sx + 0.2, -0.55, 0.68, LINEN_DARK)
b.build(bevel=0.01)

# Modul lemari 1 m (diskalakan memanjang), tinggi 2,3 m, 2 pintu
b = Builder("wardrobe")
b.box(-0.5, -0.3, 0.0, 0.5, 0.3, 2.3, OAK)
b.box(-0.003, -0.305, 0.05, 0.003, -0.3, 2.25, WALNUT)
for sx in (-0.06, 0.06):
    b.box(sx - 0.01, -0.33, 0.95, sx + 0.01, -0.3, 1.35, METAL)
b.build(bevel=0.005)

# Meja kerja 1,6 × 0,75 m dengan kursi kerja
b = Builder("desk")
b.box(-0.8, -0.375, 0.71, 0.8, 0.375, 0.75, OAK)
for sx in (-0.76, 0.76):
    b.box(sx - 0.03, -0.34, 0.0, sx + 0.03, 0.34, 0.71, WALNUT)
b.box(-0.26, -0.95, 0.42, 0.26, -0.45, 0.5, LINEN_DARK)
b.box(-0.26, -0.98, 0.5, 0.26, -0.92, 0.95, LINEN_DARK)
b.box(-0.03, -0.73, 0.0, 0.03, -0.67, 0.42, METAL)
b.build(bevel=0.01)

# Sajadah/karpet ruang salat 2,0 × 1,2 m
b = Builder("rug")
b.box(-1.0, -0.6, 0.0, 1.0, 0.6, 0.012, RUG_EDGE)
b.box(-0.92, -0.52, 0.012, 0.92, 0.52, 0.016, RUG)
b.build(bevel=0.002, segments=1)

# Sofa kontemporer 2,6 m: dudukan & sandaran berbantal kain linen, kaki logam tipis
b = Builder("sofa")
b.box(-1.3, -0.47, 0.12, 1.3, 0.47, 0.42, LINEN_DARK)
for sx in (-1.3, 1.12):
    b.box(sx, -0.47, 0.12, sx + 0.18, 0.47, 0.64, LINEN_DARK)
for i in range(3):
    x0 = -1.12 + i * 0.747
    b.box(x0 + 0.01, -0.45, 0.42, x0 + 0.737, 0.2, 0.56, LINEN)
    b.box(x0 + 0.01, 0.2, 0.42, x0 + 0.737, 0.45, 0.86, LINEN)
for sx in (-1.22, 1.22):
    for sy in (-0.4, 0.4):
        b.box(sx - 0.02, sy - 0.02, 0.0, sx + 0.02, sy + 0.02, 0.12, METAL)
b.build(bevel=0.035, segments=3)

# Meja makan kayu walnut 2,4 × 1,0 m dengan kaki pelat
b = Builder("dining_table")
b.box(-1.2, -0.5, 0.71, 1.2, 0.5, 0.76, WALNUT)
for sx in (-0.85, 0.85):
    b.box(sx - 0.04, -0.38, 0.0, sx + 0.04, 0.38, 0.71, WALNUT)
b.build(bevel=0.008)

for pid, (name, rot, target) in CC0.items():
    import_cc0(pid, name, rot, target)

bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(
    filepath=OUT, export_format="GLB", use_selection=True, export_apply=True, export_yup=True,
    export_cameras=False, export_lights=False, export_animations=False,
)
print(f"[furniture] -> {OUT}")
