"""
Bangunan kawasan ILUSTRATIF untuk masterplan 3D (tidak ada blueprint untuk tipe-tipe ini).

Bahasa arsitektur mengikuti Private Villa: plester putih hangat, plinth batu, kusen gelap, atap perisai gelap
atau atap datar berparapet, teritis lebar, balkon kaca, aksen kayu. Ukuran mengikuti aturan massing di
src/features/masterplan/estate-geometry.ts (BUILDING_RULES), jadi skala instance mendekati 1.

Satu node per (kategori, material): <kategori>__<material>. Muka depan menghadap −Y Blender (+z three.js).
Pemakaian: blender -b --factory-startup -P scripts/blender/build_estate_buildings.py -- <out.glb>
"""
import bpy
import bmesh
import math
import os
import sys
from collections import defaultdict
from mathutils import Vector

OUT = os.path.abspath(sys.argv[sys.argv.index("--") + 1])
os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)

COLORS = {
    "plaster": ((0.90, 0.87, 0.81), 0.85, 0.0),
    "stone": ((0.45, 0.42, 0.38), 0.9, 0.0),
    "roof": ((0.055, 0.052, 0.05), 0.65, 0.0),  # linear (≈ #423f3d sRGB), sejajar atap villa
    "frame": ((0.10, 0.10, 0.10), 0.4, 0.5),
    "glass": ((0.20, 0.27, 0.30), 0.08, 0.6),
    "timber": ((0.36, 0.23, 0.14), 0.55, 0.0),
    "slab": ((0.82, 0.80, 0.76), 0.8, 0.0),
    "metal": ((0.75, 0.66, 0.42), 0.35, 0.8),
}
MATS = {}
for k, (c, r, m) in COLORS.items():
    mt = bpy.data.materials.new(k)
    mt.use_nodes = True
    b = mt.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*c, 1)
    b.inputs["Roughness"].default_value = r
    b.inputs["Metallic"].default_value = m
    MATS[k] = mt

POLYS = defaultdict(list)  # (kategori, material) -> list of polygons (list of Vector)


def box(cat, mat, x0, y0, z0, x1, y1, z1):
    x0, x1 = min(x0, x1), max(x0, x1)
    y0, y1 = min(y0, y1), max(y0, y1)
    z0, z1 = min(z0, z1), max(z0, z1)
    v = [Vector(p) for p in [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]]
    for f in [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]:
        POLYS[(cat, mat)].append([v[i] for i in f])


def hip(cat, x0, y0, x1, y1, z, rise, overhang=1.0, fascia=0.35):
    """Atap perisai + fascia putih."""
    x0, y0, x1, y1 = x0 - overhang, y0 - overhang, x1 + overhang, y1 + overhang
    w, d = x1 - x0, y1 - y0
    A, B, C, D = Vector((x0, y0, z)), Vector((x1, y0, z)), Vector((x1, y1, z)), Vector((x0, y1, z))
    if w >= d:
        r = d / 2
        ra, rb = Vector((x0 + r, y0 + r, z + rise)), Vector((x1 - r, y0 + r, z + rise))
        faces = [[A, B, rb, ra], [C, D, ra, rb], [B, C, rb], [D, A, ra]]
    else:
        r = w / 2
        ra, rb = Vector((x0 + r, y0 + r, z + rise)), Vector((x0 + r, y1 - r, z + rise))
        faces = [[B, C, rb, ra], [D, A, ra, rb], [A, B, ra], [C, D, rb]]
    POLYS[(cat, "roof")].extend(faces)
    POLYS[(cat, "roof")].append([A, D, C, B])  # plafon teritis (gelap di bawah)
    box(cat, "plaster", x0, y0, z - fascia, x1, y0 + 0.08, z)
    box(cat, "plaster", x0, y1 - 0.08, z - fascia, x1, y1, z)
    box(cat, "plaster", x0, y0, z - fascia, x0 + 0.08, y1, z)
    box(cat, "plaster", x1 - 0.08, y0, z - fascia, x1, y1, z)


def flat_roof(cat, x0, y0, x1, y1, z, parapet=1.0, overhang=0.0):
    box(cat, "slab", x0 - overhang, y0 - overhang, z, x1 + overhang, y1 + overhang, z + 0.3)
    if parapet:
        t = 0.25
        for a in [(x0, y0, x1, y0 + t), (x0, y1 - t, x1, y1), (x0, y0, x0 + t, y1), (x1 - t, y0, x1, y1)]:
            box(cat, "plaster", a[0], a[1], z + 0.3, a[2], a[3], z + 0.3 + parapet)


def windows(cat, axis, plane, out, a0, a1, z0, h, n, width, sill=True):
    """n jendela merata di satu fasad. axis 'x': fasad sejajar sumbu x di y=plane; out = ±1 arah luar."""
    step = (a1 - a0) / n
    for i in range(n):
        c = a0 + step * (i + 0.5)
        lo, hi = c - width / 2, c + width / 2
        p0, p1 = plane, plane + out * 0.06
        q0, q1 = plane - out * 0.02, plane + out * 0.1
        if axis == "x":
            box(cat, "glass", lo, p0, z0, hi, p1, z0 + h)
            box(cat, "frame", lo - 0.06, q0, z0 - 0.06, hi + 0.06, q1, z0)  # ambang bawah
            box(cat, "frame", lo - 0.06, q0, z0 + h, hi + 0.06, q1, z0 + h + 0.06)
            box(cat, "frame", c - 0.03, q0, z0, c + 0.03, q1, z0 + h)  # mullion
            if sill:
                box(cat, "stone", lo - 0.1, plane, z0 - 0.12, hi + 0.1, plane + out * 0.18, z0 - 0.06)
        else:
            box(cat, "glass", p0, lo, z0, p1, hi, z0 + h)
            box(cat, "frame", q0, lo - 0.06, z0 - 0.06, q1, hi + 0.06, z0)
            box(cat, "frame", q0, lo - 0.06, z0 + h, q1, hi + 0.06, z0 + h + 0.06)
            box(cat, "frame", q0, c - 0.03, z0, q1, c + 0.03, z0 + h)


def all_sides(cat, W, D, z0, h, spacing, width):
    windows(cat, "x", -D / 2, -1, -W / 2 + 0.8, W / 2 - 0.8, z0, h, max(1, int(W / spacing)), width)
    windows(cat, "x", D / 2, 1, -W / 2 + 0.8, W / 2 - 0.8, z0, h, max(1, int(W / spacing)), width)
    windows(cat, "y", -W / 2, -1, -D / 2 + 0.8, D / 2 - 0.8, z0, h, max(1, int(D / spacing)), width)
    windows(cat, "y", W / 2, 1, -D / 2 + 0.8, D / 2 - 0.8, z0, h, max(1, int(D / spacing)), width)


def balcony(cat, x0, x1, y_face, depth, z):
    """Balkon di muka depan (−Y): pelat + railing kaca + list atas."""
    y1 = y_face - depth
    box(cat, "slab", x0, y1, z - 0.2, x1, y_face, z)
    box(cat, "glass", x0, y1, z, x1, y1 + 0.04, z + 1.05)
    box(cat, "frame", x0, y1 - 0.01, z + 1.05, x1, y1 + 0.05, z + 1.1)


# ───────── Villa kawasan (17 × 15 × 8 m): versi ringkas Private Villa ─────────
def villa():
    c, W, D = "villa", 17.0, 15.0
    box(c, "stone", -W / 2 - 0.2, -D / 2 - 0.2, 0, W / 2 + 0.2, D / 2 + 0.2, 0.6)
    box(c, "plaster", -W / 2, -D / 2, 0.6, W / 2, D / 2, 7.0)
    box(c, "plaster", -W / 2 - 0.3, -D / 2 - 0.3, 3.7, W / 2 + 0.3, D / 2 + 0.3, 4.0)  # pita lantai
    for z0 in (1.2, 4.4):
        all_sides(c, W, D, z0, 2.0, 2.6, 1.7)
    box(c, "plaster", -2.2, -D / 2 - 2.6, 0.6, -1.6, -D / 2 - 2.0, 7.6)  # pier portico
    box(c, "plaster", 1.6, -D / 2 - 2.6, 0.6, 2.2, -D / 2 - 2.0, 7.6)
    box(c, "timber", -1.2, -D / 2 - 0.05, 0.6, 1.2, -D / 2, 3.4)  # pintu kayu
    balcony(c, -W / 2 + 1, -2.6, -D / 2, 1.2, 4.0)
    balcony(c, 2.6, W / 2 - 1, -D / 2, 1.2, 4.0)
    hip(c, -W / 2, -D / 2, W / 2, D / 2, 7.0, 2.6, overhang=1.1)
    hip(c, -2.8, -D / 2 - 3.0, 2.8, -D / 2 + 3.0, 7.6, 1.6, overhang=0.4)


# ───────── Townhouse (15 × 9 × 8,5 m): 3 unit berderet, atap perisai per unit ─────────
def townhouse():
    c, W, D = "townhouse", 15.0, 9.0
    box(c, "stone", -W / 2, -D / 2, 0, W / 2, D / 2, 0.45)
    box(c, "plaster", -W / 2, -D / 2, 0.45, W / 2, D / 2, 6.6)
    for i in range(3):
        x0 = -W / 2 + i * 5
        box(c, "plaster", x0 - 0.12, -D / 2 - 0.3, 0.45, x0 + 0.12, D / 2 + 0.3, 6.9)  # dinding pemisah
        windows(c, "x", -D / 2, -1, x0 + 0.4, x0 + 3.0, 1.0, 2.0, 1, 2.0)
        box(c, "timber", x0 + 3.4, -D / 2 - 0.04, 0.45, x0 + 4.5, -D / 2, 2.9)
        windows(c, "x", -D / 2, -1, x0 + 0.6, x0 + 4.4, 3.9, 2.0, 2, 1.5, sill=False)
        balcony(c, x0 + 0.4, x0 + 4.6, -D / 2, 0.9, 3.6)
        windows(c, "x", D / 2, 1, x0 + 0.6, x0 + 4.4, 1.0, 2.0, 2, 1.5)
        windows(c, "x", D / 2, 1, x0 + 0.6, x0 + 4.4, 3.9, 2.0, 2, 1.5)
        hip(c, x0, -D / 2, x0 + 5, D / 2, 6.6, 1.9, overhang=0.6)
    windows(c, "y", -W / 2, -1, -D / 2 + 1, D / 2 - 1, 3.9, 2.0, 2, 1.2)
    windows(c, "y", W / 2, 1, -D / 2 + 1, D / 2 - 1, 3.9, 2.0, 2, 1.2)


# ───────── Hunian mid-rise (20 × 16 × 34 m): 10 lantai, balkon berselang, lobi kaca ─────────
def apartment():
    c, W, D, F, fh = "apartment", 20.0, 16.0, 10, 3.2
    top = 1.5 + F * fh
    box(c, "stone", -W / 2, -D / 2, 0, W / 2, D / 2, 1.5)
    box(c, "glass", -4, -D / 2 - 0.05, 0, 4, -D / 2, 1.45)
    box(c, "plaster", -W / 2 + 0.3, -D / 2 + 0.3, 1.5, W / 2 - 0.3, D / 2 - 0.3, top)
    for f in range(F):
        z = 1.5 + f * fh
        box(c, "slab", -W / 2, -D / 2, z - 0.15, W / 2, D / 2, z + 0.05)  # garis lantai
        all_sides(c, W - 0.6, D - 0.6, z + 0.7, 2.1, 3.0, 1.9)
        if f % 2 == 0:
            balcony(c, -W / 2 + 1.5, -1.5, -D / 2 + 0.3, 1.5, z + 0.05)
            balcony(c, 1.5, W / 2 - 1.5, -D / 2 + 0.3, 1.5, z + 0.05)
    for sx in (-W / 2, W / 2 - 0.6):  # sirip vertikal sudut
        box(c, "plaster", sx, -D / 2 - 0.2, 1.5, sx + 0.6, D / 2 + 0.2, top + 0.6)
    flat_roof(c, -W / 2, -D / 2, W / 2, D / 2, top, parapet=1.1, overhang=0.6)
    box(c, "plaster", -3, -2, top + 0.3, 3, 2, top + 3.2)  # ruang mesin lift


# ───────── Retail / F&B (16 × 12 × 8,5 m): etalase kaca, kanopi kayu, parapet ─────────
def retail():
    c, W, D = "retail", 16.0, 12.0
    box(c, "plaster", -W / 2, -D / 2, 0, W / 2, D / 2, 7.6)
    for i in range(4):
        x0 = -W / 2 + 0.5 + i * 3.8
        box(c, "glass", x0, -D / 2 - 0.06, 0.2, x0 + 3.2, -D / 2, 3.6)
        box(c, "frame", x0 + 1.55, -D / 2 - 0.1, 0.2, x0 + 1.65, -D / 2, 3.6)
    box(c, "timber", -W / 2 - 0.2, -D / 2 - 2.4, 3.8, W / 2 + 0.2, -D / 2, 4.05)  # kanopi
    windows(c, "x", -D / 2, -1, -W / 2 + 0.6, W / 2 - 0.6, 4.7, 2.0, 5, 2.0)
    windows(c, "y", -W / 2, -1, -D / 2 + 1, D / 2 - 1, 4.7, 2.0, 3, 1.6)
    windows(c, "y", W / 2, 1, -D / 2 + 1, D / 2 - 1, 4.7, 2.0, 3, 1.6)
    flat_roof(c, -W / 2, -D / 2, W / 2, D / 2, 7.6, parapet=0.9, overhang=0.3)


# ───────── Clubhouse (24 × 16 × 8,5 m): paviliun kaca, atap perisai lebar, beranda kayu ─────────
def club():
    c, W, D = "club", 24.0, 16.0
    box(c, "stone", -W / 2 - 1.5, -D / 2 - 3, 0, W / 2 + 1.5, D / 2 + 1, 0.5)
    box(c, "timber", -W / 2 - 1.2, -D / 2 - 2.8, 0.5, W / 2 + 1.2, -D / 2, 0.6)  # dek
    box(c, "plaster", -W / 2, -D / 2, 0.5, W / 2, D / 2, 5.5)
    box(c, "glass", -W / 2 + 1, -D / 2 - 0.06, 0.6, W / 2 - 1, -D / 2, 4.8)
    for i in range(9):
        x = -W / 2 + 1 + i * (W - 2) / 8
        box(c, "frame", x - 0.06, -D / 2 - 0.12, 0.6, x + 0.06, -D / 2, 4.8)
        box(c, "plaster", x - 0.25, -D / 2 - 2.6, 0.6, x + 0.25, -D / 2 - 2.1, 5.5)  # kolom beranda
    windows(c, "x", D / 2, 1, -W / 2 + 1, W / 2 - 1, 1.2, 2.8, 6, 2.4)
    windows(c, "y", -W / 2, -1, -D / 2 + 1, D / 2 - 1, 1.2, 2.8, 4, 2.0)
    windows(c, "y", W / 2, 1, -D / 2 + 1, D / 2 - 1, 1.2, 2.8, 4, 2.0)
    hip(c, -W / 2, -D / 2 - 2.8, W / 2, D / 2, 5.5, 3.6, overhang=1.4)


# ───────── Sekolah (30 × 16 × 11 m): 2 lantai, selasar berkolom, atap datar bertritisan ─────────
def education():
    c, W, D = "education", 30.0, 16.0
    box(c, "stone", -W / 2, -D / 2, 0, W / 2, D / 2, 0.5)
    box(c, "plaster", -W / 2, -D / 2 + 2.5, 0.5, W / 2, D / 2, 9.0)
    for z in (0.5, 4.75):
        box(c, "slab", -W / 2, -D / 2, z + 4.0, W / 2, -D / 2 + 2.5, z + 4.25)  # pelat selasar
        windows(c, "x", -D / 2 + 2.5, -1, -W / 2 + 1, W / 2 - 1, z + 1.0, 2.2, 9, 2.2)
        windows(c, "x", D / 2, 1, -W / 2 + 1, W / 2 - 1, z + 1.0, 2.2, 9, 2.2)
    box(c, "glass", -W / 2, -D / 2, 5.0, W / 2, -D / 2 + 0.05, 6.05)  # railing selasar atas
    for i in range(11):
        x = -W / 2 + 0.3 + i * (W - 0.6) / 10
        box(c, "plaster", x - 0.2, -D / 2, 0.5, x + 0.2, -D / 2 + 0.4, 9.0)
    flat_roof(c, -W / 2, -D / 2, W / 2, D / 2, 9.0, parapet=0.0, overhang=1.4)
    box(c, "timber", -W / 2 - 1.4, -D / 2 - 1.4, 9.3, W / 2 + 1.4, -D / 2 - 1.1, 9.6)


# ───────── Klinik (26 × 18 × 11 m): sirip vertikal, kanopi masuk ─────────
def health():
    c, W, D = "health", 26.0, 18.0
    box(c, "stone", -W / 2, -D / 2, 0, W / 2, D / 2, 0.5)
    box(c, "plaster", -W / 2, -D / 2, 0.5, W / 2, D / 2, 9.2)
    for z in (1.4, 5.6):
        all_sides(c, W, D, z, 2.4, 2.2, 1.6)
    for i in range(12):
        x = -W / 2 + 1.0 + i * (W - 2) / 11
        box(c, "plaster", x - 0.08, -D / 2 - 0.7, 4.8, x + 0.08, -D / 2, 9.2)  # sirip
    box(c, "slab", -5, -D / 2 - 4, 3.6, 5, -D / 2, 3.9)  # kanopi masuk
    for sx in (-4.6, 4.6):
        box(c, "frame", sx - 0.1, -D / 2 - 3.8, 0.5, sx + 0.1, -D / 2 - 3.6, 3.6)
    box(c, "glass", -3, -D / 2 - 0.06, 0.5, 3, -D / 2, 3.4)
    flat_roof(c, -W / 2, -D / 2, W / 2, D / 2, 9.2, parapet=1.0, overhang=0.4)


# ───────── Hunian staf (14 × 10 × 7,5 m): 2 lantai sederhana, atap perisai ─────────
def staff():
    c, W, D = "staff", 14.0, 10.0
    box(c, "stone", -W / 2, -D / 2, 0, W / 2, D / 2, 0.4)
    box(c, "plaster", -W / 2, -D / 2, 0.4, W / 2, D / 2, 5.9)
    for z in (1.1, 4.0):
        all_sides(c, W, D, z, 1.5, 2.4, 1.3)
    box(c, "timber", -0.6, -D / 2 - 0.04, 0.4, 0.6, -D / 2, 2.6)
    hip(c, -W / 2, -D / 2, W / 2, D / 2, 5.9, 2.0, overhang=0.8)


# ───────── Tempat ibadah (22 × 22 × 10 m + kubah): aula persegi, jendela tinggi, kubah ─────────
def worship():
    c, W = "worship", 22.0
    box(c, "stone", -W / 2 - 2, -W / 2 - 2, 0, W / 2 + 2, W / 2 + 2, 0.6)
    box(c, "plaster", -W / 2, -W / 2, 0.6, W / 2, W / 2, 9.5)
    all_sides(c, W, W, 2.0, 5.0, 3.2, 1.4)
    flat_roof(c, -W / 2, -W / 2, W / 2, W / 2, 9.5, parapet=0.8, overhang=0.5)
    box(c, "plaster", -6, -6, 9.8, 6, 6, 11.0)  # drum kubah
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, radius=6.0)
    for f in list(bm.faces):
        if f.calc_center_median().z < 0:
            bm.faces.remove(f)
    for f in bm.faces:
        POLYS[(c, "metal")].append([v.co.copy() + Vector((0, 0, 11.0)) for v in f.verts])
    bm.free()


for fn in (villa, townhouse, apartment, retail, club, education, health, staff, worship):
    fn()

objs = []
for (cat, matname), polys in sorted(POLYS.items()):
    verts, faces = [], []
    for poly in polys:
        o = len(verts)
        verts += [tuple(v) for v in poly]
        faces.append(tuple(range(o, o + len(poly))))
    me = bpy.data.meshes.new(f"{cat}__{matname}")
    me.from_pydata(verts, [], faces)
    me.validate()
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(f"{cat}__{matname}", me)
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(MATS[matname])
    if matname == "metal":
        for p in ob.data.polygons:
            p.use_smooth = True
    objs.append(ob)

tris = 0
for o in objs:
    o.data.calc_loop_triangles()
    tris += len(o.data.loop_triangles)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(filepath=OUT, export_format="GLB", use_selection=True, export_yup=True,
                          export_cameras=False, export_lights=False, export_animations=False)
print(f"[estate] {len(objs)} node, ~{tris} segitiga -> {OUT}")
