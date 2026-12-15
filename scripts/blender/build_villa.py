"""
Serenity Hills — Private Villa (visualisasi konseptual), dibangun headless di Blender.

    "C:/Program Files/Blender Foundation/Blender 5.2/blender.exe" -b --factory-startup \
        -P scripts/blender/build_villa.py -- public/models/villa/villa-raw.glb

Sumber data (jangan menebak di luar ini):
  * scripts/blender/elevation-spec.json  — ukuran tampak depan/samping (docs/elevation-spec.md)
  * scripts/blender/rooms.json           — ruang & tangga dari src/content/villa.ts (export-rooms.mjs)

Koordinat denah: x 0–30 (kiri→kanan), z 0–40 (belakang→depan), y = tinggi (m).
Blender: X = x − 15, Y = 20 − z, Z = y. Ekspor glTF Y-up → three: (x − 15, y, z − 20).

Kontrak nama node (dipakai src/features/villa/VillaModel.tsx):
  <GRUP>__<bagian>__<material>
  GRUP   : GF | FF | ROOF
  bagian : base (selalu tampil) | lower | upper (dipotong di lantai + 1.35 m untuk mode potongan) | pier
  material: plaster | stone | roof | fascia | frame | glass | timber | slab | railglass
"""

import json
import math
import os
import sys
from collections import defaultdict

import bmesh
import bpy

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else os.path.join(ROOT, "public/models/villa/villa-raw.glb")

with open(os.path.join(ROOT, "scripts/blender/elevation-spec.json"), encoding="utf8") as f:
    SPEC = json.load(f)
with open(os.path.join(ROOT, "scripts/blender/rooms.json"), encoding="utf8") as f:
    DATA = json.load(f)

T = SPEC["targetsM"]
A = DATA["assumptions"]
ROOMS = DATA["rooms"]
STAIRS = DATA["stairs"]

# ── Ketinggian (spec §2; sama dengan MODEL_ASSUMPTIONS) ───────────────────────────
GF = A["plinthM"]                                   # 0.61
FF = GF + A["groundFloorHeightM"]                   # 4.91
EAVE = FF + A["firstFloorHeightM"]                  # 8.52
SLAB = 0.30
CUT = 1.35                                          # = CUT_HEIGHT di VillaModel.tsx
GF_WIN = (T["groundFloorWindowHeadSill"][1], T["groundFloorWindowHeadSill"][0])   # sill, head
FF_WIN = (T["firstFloorWindowHeadSill"][1], T["firstFloorWindowHeadSill"][0])
RAIL_H = T["balconyRailHeight"]

# ── Tapak (spec §1/§3, keputusan 2026-12-15) ──────────────────────────────────────
WALL_W = T["wallWidth"]                             # 28.0
X0, X1 = 1.4, 1.4 + WALL_W                          # 1.4 … 29.4 (menampung garasi denah s/d x 29.4)
XC = (X0 + X1) / 2                                  # sumbu fasad 15.4
PLOT_W = SPEC["normalization"]["plotWidthM"]
OVER = T["mainEaveOverhangClamped"]                 # 1.0 (dibatasi kavling)
EX0, EX1 = X0 - OVER, min(X1 + OVER, PLOT_W - 0.1)  # teritis kanan dibatasi batas kavling
GF_FRONT, FF_FRONT = 31.7, 31.3
GF_REAR, FF_REAR = 9.5, 7.1
BALCONY_EDGE = 33.9
CANOPY_FRONT = BALCONY_EDGE + 0.4
WALL_T = 0.25

# Portico mengikuti teras depan denah (13.1–19.1) karena garasi 4 mobil (denah) dimulai di x 19.2
PIER_W = T["pierWidth"]
PIER_L = (12.4, 12.4 + PIER_W)
PIER_R = (19.2, 19.2 + PIER_W)
PORTICO_C = (PIER_L[0] + PIER_R[1]) / 2             # 16.25
PIER_Z = (CANOPY_FRONT - PIER_W, CANOPY_FRONT)
CENTRAL_W = T["centralRoofEaveWidth"]               # 15.42

GARAGE = (19.2, 29.4, 31.7, 35.7)                   # x0, x1, z0, z1 (bagian yang menjorok)
GARAGE_EAVE = 3.9


def spec_bays():
    """Tujuh bay tampak depan (spec §3), dipetakan ke sumbu fasad XC, dengan pier 0.15 m di tiap sisi."""
    m, cx = SPEC["normalization"]["metersPerPx"], SPEC["front"]["centerXPx"]
    out = []
    for b in SPEC["front"]["bays"]:
        a0 = XC + (b["xPx"][0] - cx) * m + 0.15
        a1 = XC + (b["xPx"][1] - cx) * m - 0.15
        out.append((round(a0, 3), round(a1, 3), b["panes"], b["id"]))
    return out


# ── Penampung geometri ────────────────────────────────────────────────────────────
BOXES = defaultdict(list)    # (grup, bagian, material) -> [(x0,x1,z0,z1,y0,y1)]
POLYS = defaultdict(list)    # (grup, bagian, material) -> [[(X,Y,Z), …]]
SPLIT = {"GF": GF + CUT, "FF": FF + CUT}


def box(group, part, mat, x0, x1, z0, z1, y0, y1):
    """Box di koordinat denah. Bagian 'cut' dipecah otomatis menjadi lower/upper."""
    x0, x1 = min(x0, x1), max(x0, x1)
    z0, z1 = min(z0, z1), max(z0, z1)
    if x1 - x0 < 1e-3 or z1 - z0 < 1e-3 or y1 - y0 < 1e-3:
        return
    if part == "cut":
        c = SPLIT[group]
        if y1 <= c:
            BOXES[(group, "lower", mat)].append((x0, x1, z0, z1, y0, y1))
        elif y0 >= c:
            BOXES[(group, "upper", mat)].append((x0, x1, z0, z1, y0, y1))
        else:
            BOXES[(group, "lower", mat)].append((x0, x1, z0, z1, y0, c))
            BOXES[(group, "upper", mat)].append((x0, x1, z0, z1, c, y1))
        return
    BOXES[(group, part, mat)].append((x0, x1, z0, z1, y0, y1))


def fbox(group, axis, a0, a1, d0, d1, y0, y1, mat, part="cut"):
    """Box pada fasad: a = sepanjang fasad, d = arah tebal fasad."""
    if axis == "x":
        box(group, part, mat, a0, a1, d0, d1, y0, y1)
    else:
        box(group, part, mat, d0, d1, a0, a1, y0, y1)


FACADE_LINES = []  # (grup, sumbu, bidang, a0, a1) — partisi tidak digambar di atas dinding fasad


def facade(group, axis, plane, outward, a0, a1, y0, y1, openings, t=WALL_T):
    """Dinding fasad dengan bukaan: pier, ambang bawah, lintel, kusen, mullion, kaca, ambang batu."""
    FACADE_LINES.append((group, axis, plane, min(a0, a1), max(a0, a1)))
    inner = plane - outward * t
    wd = (min(plane, inner), max(plane, inner))
    cursor = a0
    for op in sorted(openings, key=lambda o: o["a0"]):
        o0, o1, sill, head = op["a0"], op["a1"], op["sill"], op["head"]
        fbox(group, axis, cursor, o0, *wd, y0, y1, "plaster")
        if sill > y0:
            fbox(group, axis, o0, o1, *wd, y0, sill, "plaster")
        if head < y1:
            fbox(group, axis, o0, o1, *wd, head, y1, "plaster")
        cursor = o1
        kind, panes = op.get("kind", "window"), op.get("panes", 1)
        sb, fd, fw, mw = 0.07, 0.10, 0.07, 0.05
        f = (plane - outward * (sb + fd), plane - outward * sb)
        fr = (min(f), max(f))
        if kind == "garage":
            # Pintu garasi panel kayu (papan horizontal dengan nat) + kusen atas
            pd = (plane - outward * 0.16, plane - outward * 0.10)
            pdr = (min(pd), max(pd))
            y = sill
            while y < head - 0.01:
                top = min(y + 0.24, head)
                fbox(group, axis, o0, o1, *pdr, y, top - 0.015, "timber")
                y = top
            fbox(group, axis, o0, o1, *fr, head - fw, head, "frame")
            continue
        # kusen keliling
        fbox(group, axis, o0, o0 + fw, *fr, sill, head, "frame")
        fbox(group, axis, o1 - fw, o1, *fr, sill, head, "frame")
        fbox(group, axis, o0, o1, *fr, head - fw, head, "frame")
        fbox(group, axis, o0, o1, *fr, sill, sill + fw, "frame")
        # mullion & transom
        w = (o1 - o0) / panes
        for i in range(1, panes):
            m = o0 + w * i
            fbox(group, axis, m - mw / 2, m + mw / 2, *fr, sill, head, "frame")
        if head - sill > 2.6:
            ty = sill + (head - sill) * 0.78
            fbox(group, axis, o0, o1, *fr, ty - mw / 2, ty + mw / 2, "frame")
        # kaca (tipis, di tengah kedalaman kusen)
        gm = plane - outward * (sb + fd / 2)
        fbox(group, axis, o0 + fw, o1 - fw, gm - 0.01, gm + 0.01, sill + fw, head - fw, "glass")
        # architrave: bingkai plester putih yang menonjol di sekeliling bukaan
        if op.get("trim", True):
            tw, tp = 0.2, (min(plane, plane + outward * 0.07), max(plane, plane + outward * 0.07))
            fbox(group, axis, o0 - tw, o0, *tp, sill if kind == "door" else sill - 0.06, head + tw, "fascia")
            fbox(group, axis, o1, o1 + tw, *tp, sill if kind == "door" else sill - 0.06, head + tw, "fascia")
            fbox(group, axis, o0 - tw, o1 + tw, *tp, head, head + tw, "fascia")
        # ambang batu (jendela saja)
        if kind == "window" and sill > y0 + 0.05:
            s = (plane - outward * 0.05, plane + outward * 0.06)
            fbox(group, axis, o0 - 0.05, o1 + 0.05, min(s), max(s), sill - 0.06, sill, "stone")
    fbox(group, axis, cursor, a1, *wd, y0, y1, "plaster")


def win(a0, a1, sill, head, panes=1, kind="window"):
    return {"a0": a0, "a1": a1, "sill": sill, "head": head, "panes": panes, "kind": kind}


def hip(group, mat, x0, z0, x1, z1, y0, rise, edges=("rear", "front", "left", "right"), side_z=None, soffit_z=None):
    """Atap perisai di koordinat denah; bubungan sejajar sisi terpanjang.

    edges   : tepi yang diberi fascia (tepi yang tertutup atap lain dilewati agar tidak bertumpuk)
    side_z  : rentang z fascia sisi kiri/kanan (default seluruh kedalaman)
    soffit_z: rentang z plafon teritis (default seluruh kedalaman)
    """
    w, d = x1 - x0, z1 - z0
    y1 = y0 + rise
    P = lambda x, z, y: (x - 15.0, 20.0 - z, y)
    A_, B_, C_, D_ = P(x0, z0, y0), P(x1, z0, y0), P(x1, z1, y0), P(x0, z1, y0)
    if w >= d:
        r = d / 2
        ra, rb = P(x0 + r, z0 + r, y1), P(x1 - r, z0 + r, y1)
        faces = [[D_, C_, rb, ra], [B_, A_, ra, rb], [A_, D_, ra], [C_, B_, rb]]
    else:
        r = w / 2
        ra, rb = P(x0 + r, z0 + r, y1), P(x0 + r, z1 - r, y1)
        faces = [[A_, D_, rb, ra], [C_, B_, ra, rb], [B_, A_, ra], [D_, C_, rb]]
    POLYS[(group, "base", mat)].extend(faces)
    # fascia (lebih dalam, sesuai pita tebal di bawah atap pada elevasi) + plafon teritis (soffit)
    ft, fh = 0.08, 0.38
    sz0, sz1 = side_z or (z0, z1)
    if "rear" in edges:
        box(group, "base", "fascia", x0 - ft, x1 + ft, z0 - ft, z0, y0 - fh, y0)
    if "front" in edges:
        box(group, "base", "fascia", x0 - ft, x1 + ft, z1, z1 + ft, y0 - fh, y0)
    if "left" in edges:
        box(group, "base", "fascia", x0 - ft, x0, sz0, sz1, y0 - fh, y0)
    if "right" in edges:
        box(group, "base", "fascia", x1, x1 + ft, sz0, sz1, y0 - fh, y0)
    oz0, oz1 = soffit_z or (z0, z1)
    box(group, "base", "fascia", x0, x1, oz0, oz1, y0 - fh - 0.04, y0 - fh)


def rect_minus(x0, x1, z0, z1, holes):
    """Persegi dikurangi lubang (kompresi koordinat), mengembalikan sel-sel box."""
    xs = sorted({x0, x1, *[h[i] for h in holes for i in (0, 1) if x0 < h[i] < x1]})
    zs = sorted({z0, z1, *[h[i] for h in holes for i in (2, 3) if z0 < h[i] < z1]})
    cells = []
    for i in range(len(xs) - 1):
        for j in range(len(zs) - 1):
            cx, cz = (xs[i] + xs[i + 1]) / 2, (zs[j] + zs[j + 1]) / 2
            if not any(h[0] < cx < h[1] and h[2] < cz < h[3] for h in holes):
                cells.append((xs[i], xs[i + 1], zs[j], zs[j + 1]))
    return cells


def room(rid):
    return next(r for r in ROOMS if r["id"] == rid)["rect"]


# ══ LANTAI DASAR ═════════════════════════════════════════════════════════════════
# Plinth batu
for b in [
    (X0 - 0.3, X1 + 0.3, GF_REAR - 0.3, GF_FRONT + 0.3, 0, GF),
    (PIER_L[0], GARAGE[0], 28.4, CANOPY_FRONT, 0, GF),                 # lantai portico / teras depan
    (GARAGE[0], GARAGE[1], GARAGE[2], GARAGE[3] + 0.2, 0, GF),         # lantai garasi
    (3.0, 10.2, 5.6, GF_REAR, 0, GF),                                  # teras belakang
    (PIER_L[1] + 0.5, GARAGE[0] - 0.5, CANOPY_FRONT, CANOPY_FRONT + 0.5, 0, GF * 2 / 3),  # anak tangga
    (PIER_L[1] + 0.8, GARAGE[0] - 0.8, CANOPY_FRONT + 0.5, CANOPY_FRONT + 1.0, 0, GF / 3),
]:
    box("GF", "base", "stone", *b)

gf_y = (GF, FF)
# Fasad depan kiri (bay luar-kiri, sayap-kiri, sisi portico kiri)
bays = spec_bays()
front_left = [win(a0, min(a1, PIER_L[0] - 0.2), *GF_WIN, p) for a0, a1, p, bid in bays if a1 <= PIER_L[0] + 0.5]
facade("GF", "x", GF_FRONT, +1, X0, PIER_L[0], *gf_y, front_left)
# Dinding balik portico (kiri) & dinding belakang portico dengan pintu utama ganda + jendela samping
facade("GF", "z", PIER_L[1], +1, 28.4, GF_FRONT, *gf_y, [])
foyer = room("GF-FOYER")
door_c = foyer["x"] + foyer["w"] / 2
facade("GF", "x", 28.4, +1, PIER_L[1], GARAGE[0], *gf_y, [
    win(PIER_L[1] + 0.25, door_c - 1.75, GF, GF_WIN[1], 1, "door"),
    win(door_c - 1.5, door_c + 1.5, GF, GF_WIN[1], 4, "door"),
    win(door_c + 1.75, GARAGE[0] - 0.25, GF, GF_WIN[1], 1, "door"),
])
# Garasi menjorok (denah): 4 pintu panel kayu
gw = (GARAGE[1] - GARAGE[0] - 5 * 0.3) / 4
gdoors = [win(GARAGE[0] + 0.3 + i * (gw + 0.3), GARAGE[0] + 0.3 + i * (gw + 0.3) + gw, GF, 3.0, 1, "garage") for i in range(4)]
facade("GF", "x", GARAGE[3], +1, GARAGE[0], GARAGE[1], GF, GARAGE_EAVE, gdoors)
facade("GF", "z", GARAGE[0], -1, 28.4, GARAGE[3], GF, GARAGE_EAVE, [])
facade("GF", "z", X1, +1, GF_FRONT, GARAGE[3], GF, GARAGE_EAVE, [])

# Sisi kanan (+x): kamar tamu, KM tamu, ruang studi
g = lambda rid: room(rid)
facade("GF", "z", X1, +1, GF_REAR, GF_FRONT, *gf_y, [
    win(g("GF-GUEST-BEDROOM")["z"] + 1.1, g("GF-GUEST-BEDROOM")["z"] + g("GF-GUEST-BEDROOM")["d"] - 1.1, *GF_WIN, 2),
    win(15.8, 17.7, 2.9, 4.0, 2),
    win(g("GF-STUDIO")["z"] + 1.2, g("GF-STUDIO")["z"] + g("GF-STUDIO")["d"] - 1.2, *GF_WIN, 3),
])
# Sisi kiri (−x): ruang keluarga, dapur bersih, dapur kotor, ruang cuci
facade("GF", "z", X0, -1, GF_REAR, GF_FRONT, *gf_y, [
    win(10.5, 15.5, *GF_WIN, 3),
    win(17.6, 21.1, 2.0, 4.0, 3),
    win(23.0, 25.8, 2.9, 4.0, 2),
    win(28.2, 30.8, 2.9, 4.0, 2),
])
# Belakang (−z): pintu geser ke teras & kolam
facade("GF", "x", GF_REAR, -1, X0, X1, *gf_y, [
    win(3.2, 9.4, GF, GF_WIN[1], 4, "door"),
    win(11.0, 20.8, GF, GF_WIN[1], 6, "door"),
    win(23.6, 27.8, *GF_WIN, 3),
])

# Pier portico double-height (pier persegi, spec §3)
for px0, px1 in (PIER_L, PIER_R):
    box("GF", "pier", "plaster", px0, px1, *PIER_Z, GF, T["centralEave"])
    box("GF", "pier", "stone", px0 - 0.08, px1 + 0.08, PIER_Z[0] - 0.08, PIER_Z[1] + 0.08, GF, GF + 0.45)

# ══ LANTAI 2 ═════════════════════════════════════════════════════════════════════
ff_y = (FF, EAVE)
holes = [(r["x"], r["x"] + r["w"], r["z"], r["z"] + r["d"]) for r in (room("FF-VOID"),)]
holes += [(s["rect"]["x"], s["rect"]["x"] + s["rect"]["w"], s["rect"]["z"], s["rect"]["z"] + s["rect"]["d"]) for s in STAIRS if s["floor"] == "GF"]
for c in rect_minus(EX0, EX1, 6.6, CANOPY_FRONT, holes):
    box("FF", "base", "slab", c[0], c[1], c[2], c[3], FF - SLAB, FF)
# Pita kanopi (tepi pelat yang menebal, spec §2: 4.68–5.14)
cb0, cb1 = T["canopyBand"]
for b in [
    (EX0, EX1, CANOPY_FRONT - 0.3, CANOPY_FRONT), (EX0, EX1, 6.6, 6.9),
    (EX0, EX0 + 0.3, 6.6, CANOPY_FRONT), (EX1 - 0.3, EX1, 6.6, CANOPY_FRONT),
]:
    box("FF", "base", "fascia", *b, cb0, cb1)

facade("FF", "x", FF_FRONT, +1, X0, X1, *ff_y, [win(a0, a1, *FF_WIN, p) for a0, a1, p, bid in bays])
facade("FF", "z", X0, -1, FF_REAR, FF_FRONT, *ff_y, [
    win(8.2, 13.7, *FF_WIN, 3), win(16.6, 20.1, *FF_WIN, 2), win(25.5, 30.2, *FF_WIN, 3),
])
facade("FF", "z", X1, +1, FF_REAR, FF_FRONT, *ff_y, [
    win(8.3, 13.3, 6.8, 8.2, 3), win(15.7, 18.7, 6.8, 8.2, 2), win(20.8, 23.2, 6.8, 8.2, 1), win(25.5, 30.2, *FF_WIN, 3),
])
facade("FF", "x", FF_REAR, -1, X0, X1, *ff_y, [
    win(4.3, 9.1, *FF_WIN, 3), win(14.6, 19.4, 6.8, 8.2, 3), win(22.6, 26.2, 6.8, 8.2, 2),
])

# Pilaster di batas bay tampak depan (spec §3) dan di sudut fasad
bounds = [((bays[i][1] + bays[i + 1][0]) / 2, bays[i + 1][0] - bays[i][1]) for i in range(len(bays) - 1)]
for xm, gap in bounds:
    pw = max(0.26, min(0.45, gap - 0.04))
    box("FF", "cut", "fascia", xm - pw / 2, xm + pw / 2, FF_FRONT, FF_FRONT + 0.1, FF, EAVE - 0.45)
    if xm < PIER_L[0] - 0.5:  # lantai dasar kiri (sisi kanan tertutup portico & garasi)
        box("GF", "cut", "fascia", xm - pw / 2, xm + pw / 2, GF_FRONT, GF_FRONT + 0.1, GF, FF - SLAB)
for cx in (X0, X1 - 0.45):
    box("FF", "cut", "fascia", cx, cx + 0.45, FF_FRONT, FF_FRONT + 0.1, FF, EAVE - 0.45)
    box("GF", "cut", "fascia", cx, cx + 0.45, GF_FRONT, GF_FRONT + 0.1, GF, FF - SLAB)
# Frieze: pita tebal di puncak dinding lantai 2 (di bawah teritis), keempat sisi
fz = (EAVE - 0.45, EAVE)
box("FF", "cut", "fascia", X0 - 0.08, X1 + 0.08, FF_FRONT, FF_FRONT + 0.08, *fz)
box("FF", "cut", "fascia", X0 - 0.08, X1 + 0.08, FF_REAR - 0.08, FF_REAR, *fz)
box("FF", "cut", "fascia", X0 - 0.08, X0, FF_REAR, FF_FRONT, *fz)
box("FF", "cut", "fascia", X1, X1 + 0.08, FF_REAR, FF_FRONT, *fz)

# Balkon depan dengan railing kaca (spec §4)
for (a0, a1, d) in [(EX0 + 0.35, EX1 - 0.35, "front")]:
    box("FF", "lower", "railglass", a0, a1, BALCONY_EDGE + 0.33, BALCONY_EDGE + 0.35, FF, FF + RAIL_H - 0.05)
    box("FF", "lower", "frame", a0, a1, BALCONY_EDGE + 0.31, BALCONY_EDGE + 0.37, FF + RAIL_H - 0.05, FF + RAIL_H)
    n = int((a1 - a0) / 2.4)
    for i in range(n + 1):
        px = a0 + (a1 - a0) * i / n
        box("FF", "lower", "frame", px - 0.025, px + 0.025, BALCONY_EDGE + 0.31, BALCONY_EDGE + 0.37, FF, FF + RAIL_H)
for sx in (EX0 + 0.35, EX1 - 0.35):
    box("FF", "lower", "railglass", sx - 0.01, sx + 0.01, FF_FRONT, BALCONY_EDGE + 0.35, FF, FF + RAIL_H - 0.05)
    box("FF", "lower", "frame", sx - 0.03, sx + 0.03, FF_FRONT, BALCONY_EDGE + 0.37, FF + RAIL_H - 0.05, FF + RAIL_H)

# ══ Partisi interior (tepi ruang yang berbatasan dengan ruang lain) ════════════════
def inside(px, pz, r):
    return r["x"] < px < r["x"] + r["w"] and r["z"] < pz < r["z"] + r["d"]


for fl, (y0, y1) in (("GF", (GF, FF - SLAB)), ("FF", (FF, EAVE - 0.3))):
    enc = [r for r in ROOMS if r["floor"] == fl and r["enclosed"]]
    for r in enc:
        x, z, w, d = r["rect"]["x"], r["rect"]["z"], r["rect"]["w"], r["rect"]["d"]
        for edge, pts, bx in [
            ("n", [(x + w * t_, z - 0.6) for t_ in (.2, .5, .8)], (x, x + w, z, z + 0.12)),
            ("s", [(x + w * t_, z + d + 0.6) for t_ in (.2, .5, .8)], (x, x + w, z + d - 0.12, z + d)),
            ("w", [(x - 0.6, z + d * t_) for t_ in (.2, .5, .8)], (x, x + 0.12, z, z + d)),
            ("e", [(x + w + 0.6, z + d * t_) for t_ in (.2, .5, .8)], (x + w - 0.12, x + w, z, z + d)),
        ]:
            # Setiap tepi ruang tertutup diberi dinding, kecuali yang berimpit dengan dinding fasad
            # (ruang denah tidak selalu menempel ke fasad elevasi, sehingga partisi menjaga keterbacaan ruang).
            if edge in ("n", "s"):
                line_axis, pos, a_lo, a_hi = "x", (z if edge == "n" else z + d), x, x + w
            else:
                line_axis, pos, a_lo, a_hi = "z", (x if edge == "w" else x + w), z, z + d
            on_facade = any(
                g == fl and ax == line_axis and abs(pl - pos) < 0.5 and min(a_hi, b1) - max(a_lo, b0) > 0.5 * (a_hi - a_lo)
                for g, ax, pl, b0, b1 in FACADE_LINES
            )
            if not on_facade:
                box(fl, "cut", "plaster", bx[0], bx[1], bx[2], bx[3], y0, y1)

# ══ Tangga lantai dasar (anak tangga melayang + spine) ═════════════════════════════
for s in STAIRS:
    if s["floor"] != "GF":
        continue
    r = s["rect"]
    n = 14
    rise, go = (FF - GF) / n, r["d"] / n
    for i in range(n):
        zf = r["z"] + r["d"] - go * (i + 1)
        y = GF + rise * (i + 1)
        box("GF", "cut", "timber", r["x"] + 0.1, r["x"] + r["w"] - 0.1, zf, zf + go + 0.03, y - 0.05, y)
        cx = r["x"] + r["w"] / 2
        box("GF", "cut", "frame", cx - 0.15, cx + 0.15, zf, zf + go, y - rise, y - 0.05)

# ══ ATAP: tiga tingkat (spec §2) + atap garasi ══════════════════════════════════════
front_eave = CANOPY_FRONT + 0.5
# Kedalaman atap dari tampak samping (spec §4): atap utama ±18 m di tengah kedalaman (z 10.1–28.1),
# sayap depan lebih rendah (z 21.7–), sayap belakang rendah. Bubungan utama sejajar fasad ±11.5 m,
# cocok dengan bubungan ±11.8 m di tampak depan.
side_m = SPEC["normalization"]["metersPerPx"]
side_z = lambda px: 20.0 + (px - SPEC["side"]["centerXPx"]) * side_m
main_z0, main_z1 = side_z(SPEC["side"]["centralRoof"]["eaveXPx"][0]), side_z(SPEC["side"]["centralRoof"]["eaveXPx"][1])
# Atap utama menutup seluruh bagian belakang (tanpa sayap belakang terpisah yang bertumpuk).
# Kemiringan utama (±16°) ≈ sayap depan (±16°) sehingga pertemuannya membentuk lembah yang bersih.
front_z0 = side_z(SPEC["side"]["frontWingRoof"]["eaveXPx"][0])
hip("ROOF", "roof", EX0, 5.6, EX1, main_z1, EAVE, T["mainRidge"] - EAVE, edges=("rear", "left", "right"))
hip("ROOF", "roof", EX0, front_z0, EX1, front_eave, EAVE, T["frontWingRidge"] - EAVE,
    edges=("front", "left", "right"), side_z=(main_z1, front_eave), soffit_z=(main_z1, front_eave))   # sayap depan, 10.36
# Atap tengah/portico: tepi belakang diletakkan di z tempat lereng sayap depan > teritisnya (tersembunyi),
# sehingga tidak ada fascia yang melayang di atas atap sayap depan.
front_slope = (T["frontWingRidge"] - EAVE) / ((front_eave - front_z0) / 2)
t3_z0 = front_z0 + (T["centralEave"] - EAVE) / front_slope + 0.35
hip("ROOF", "roof", PORTICO_C - CENTRAL_W / 2, t3_z0, PORTICO_C + CENTRAL_W / 2, CANOPY_FRONT + 1.0,
    T["centralEave"], T["centralRidge"] - T["centralEave"], edges=("front", "left", "right"))  # tengah, 12.04
hip("ROOF", "roof", GARAGE[0] - 0.3, GARAGE[2] - 0.3, min(GARAGE[1] + 0.5, PLOT_W - 0.1), GARAGE[3] + 0.5, GARAGE_EAVE, 0.65)
# Balok portico di atas pier
box("ROOF", "base", "fascia", PIER_L[0], PIER_R[1], *PIER_Z, T["centralEave"] - 0.6, T["centralEave"])

# ══ Bangun mesh di Blender ════════════════════════════════════════════════════════
bpy.ops.wm.read_factory_settings(use_empty=True)
COLORS = {
    "plaster": ((0.86, 0.83, 0.77, 1), 0.0, 0.9, 1.0),
    "stone": ((0.42, 0.40, 0.37, 1), 0.0, 0.85, 1.0),
    "roof": ((0.16, 0.16, 0.16, 1), 0.0, 0.7, 1.0),
    "fascia": ((0.88, 0.86, 0.82, 1), 0.0, 0.8, 1.0),
    "frame": ((0.04, 0.04, 0.04, 1), 0.6, 0.4, 1.0),
    "glass": ((0.35, 0.45, 0.48, 1), 0.3, 0.05, 0.42),
    "timber": ((0.40, 0.26, 0.15, 1), 0.0, 0.55, 1.0),
    "slab": ((0.80, 0.78, 0.73, 1), 0.0, 0.85, 1.0),
    "railglass": ((0.65, 0.76, 0.78, 1), 0.2, 0.05, 0.2),
}
MATS = {}
for name, (col, metal, rough, alpha) in COLORS.items():
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = col
    bsdf.inputs["Metallic"].default_value = metal
    bsdf.inputs["Roughness"].default_value = rough
    if alpha < 1:
        bsdf.inputs["Alpha"].default_value = alpha
        if hasattr(m, "surface_render_method"):
            m.surface_render_method = "BLENDED"
    MATS[name] = m

BOX_FACES = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (2, 3, 7, 6), (3, 0, 4, 7), (1, 2, 6, 5)]


def make_object(name, verts, faces, mat):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(MATS[mat])
    return ob


stats = {"objects": 0, "boxes": 0}
for (grp, part, mat), boxes in sorted(BOXES.items()):
    verts, faces = [], []
    for (x0, x1, z0, z1, y0, y1) in boxes:
        X0_, X1_ = x0 - 15.0, x1 - 15.0
        Y0_, Y1_ = 20.0 - z1, 20.0 - z0
        o = len(verts)
        verts += [(X0_, Y0_, y0), (X1_, Y0_, y0), (X1_, Y1_, y0), (X0_, Y1_, y0),
                  (X0_, Y0_, y1), (X1_, Y0_, y1), (X1_, Y1_, y1), (X0_, Y1_, y1)]
        faces += [tuple(o + i for i in f) for f in BOX_FACES]
    name = f"{grp}__{part}__{mat}"
    if (grp, part, mat) in POLYS:
        name += "_box"
    ob = make_object(name, verts, faces, mat)
    if mat not in ("glass", "railglass"):
        bev = ob.modifiers.new("Bevel", "BEVEL")
        bev.width = 0.012
        bev.segments = 1
        bev.limit_method = "ANGLE"
    stats["objects"] += 1
    stats["boxes"] += len(boxes)

for (grp, part, mat), polys in sorted(POLYS.items()):
    verts, faces = [], []
    for poly in polys:
        o = len(verts)
        verts += list(poly)
        faces.append(tuple(range(o, o + len(poly))))
    ob = make_object(f"{grp}__{part}__{mat}", verts, faces, mat)
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    for fce in bm.faces:
        fce.normal_update()
        if fce.normal.z < 0:
            fce.normal_flip()
    bm.to_mesh(ob.data)
    bm.free()
    sol = ob.modifiers.new("Solidify", "SOLIDIFY")
    sol.thickness = 0.16
    sol.offset = -1.0
    stats["objects"] += 1

# ───────── Bake ambient occlusion ke satu atlas (UV0), dipakai three.js sebagai aoMap ─────────
AO_OUT = os.environ.get("VILLA_AO")
if AO_OUT:
    import math
    AO_RES = int(os.environ.get("VILLA_AO_RES", "2048"))
    scene = bpy.context.scene
    objs = [o for o in scene.objects if o.type == "MESH"]
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.convert(target="MESH")  # terapkan bevel/solidify agar UV & bake sesuai geometri akhir
    is_glass = lambda o: o.name.split("__")[2].replace("_box", "") in ("glass", "railglass")
    bake_objs = [o for o in objs if not is_glass(o)]
    for o in objs:
        o.hide_render = is_glass(o)  # kaca tidak ikut menghalangi cahaya langit
        while o.data.uv_layers:
            o.data.uv_layers.remove(o.data.uv_layers[0])
        o.data.uv_layers.new(name="AO")
    # tanah sementara agar kaki dinding & bawah teritis menerima oklusi dari permukaan tanah
    bpy.ops.mesh.primitive_plane_add(size=160, location=(0, 0, 0))
    ground = bpy.context.active_object
    bpy.ops.object.select_all(action="DESELECT")
    for o in bake_objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = bake_objs[0]
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.0, scale_to_bounds=False)
    bpy.ops.uv.select_all(action="SELECT")
    bpy.ops.uv.pack_islands(margin=0.0015, rotate=True)
    bpy.ops.object.mode_set(mode="OBJECT")
    img = bpy.data.images.new("villa_ao", AO_RES, AO_RES, alpha=False)
    img.generated_color = (1, 1, 1, 1)
    for m in {o.active_material for o in bake_objs}:
        node = m.node_tree.nodes.new("ShaderNodeTexImage")
        node.image = img
        m.node_tree.nodes.active = node
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = int(os.environ.get("VILLA_AO_SAMPLES", "96"))
    if scene.world is None:
        scene.world = bpy.data.worlds.new("World")
    scene.world.light_settings.distance = 3.0
    bpy.ops.object.bake(type="AO", margin=6, margin_type="EXTEND", use_clear=False)
    img.filepath_raw = os.path.abspath(AO_OUT)
    img.file_format = "PNG"
    img.save()
    for m in {o.active_material for o in bake_objs}:
        m.node_tree.nodes.remove(m.node_tree.nodes.active)
    bpy.data.objects.remove(ground)
    for o in objs:
        o.hide_render = False
    print(f"[build_villa] AO {AO_RES}px -> {AO_OUT}")

os.makedirs(os.path.dirname(os.path.abspath(OUT)), exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=os.path.abspath(OUT),
    export_format="GLB",
    export_apply=True,
    export_yup=True,
    export_materials="EXPORT",
    export_cameras=False,
    export_lights=False,
    export_animations=False,
)
tris = 0
dg = bpy.context.evaluated_depsgraph_get()
for ob in bpy.context.scene.objects:
    ev = ob.evaluated_get(dg).to_mesh()
    ev.calc_loop_triangles()
    tris += len(ev.loop_triangles)
    ob.evaluated_get(dg).to_mesh_clear()
print(f"[build_villa] {stats['objects']} objek, {stats['boxes']} box, ~{tris} segitiga -> {OUT}")
print("[build_villa] bay depan:", [(round(a, 2), round(b, 2), p) for a, b, p, _ in bays])
