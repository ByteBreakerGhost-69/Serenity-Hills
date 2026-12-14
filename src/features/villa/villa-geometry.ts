import * as THREE from "three";
import type { FloorId, Room } from "@/content/types";
import { MODEL_ASSUMPTIONS as A, PLOT, VILLA_ROOMS, VILLA_STAIRS } from "@/content/villa";
import { boxAt, hipRoof, merge } from "@/features/scene/geometry";

/** Pusat lahan sebagai origin dunia: 1 unit = 1 meter (konseptual), Y ke atas, depan villa = +Z. */
export const OX = PLOT.widthM / 2;
export const OZ = PLOT.depthM / 2;
export const wx = (x: number) => x - OX;
export const wz = (z: number) => z - OZ;

export const GF_LEVEL = A.plinthM;
export const FF_LEVEL = A.plinthM + A.groundFloorHeightM;
export const SLAB = 0.3;
export const ROOF_LEVEL = FF_LEVEL + A.firstFloorHeightM;

export function floorLevel(floor: FloorId) {
  return floor === "GF" ? GF_LEVEL : FF_LEVEL;
}
export function floorHeight(floor: FloorId) {
  return floor === "GF" ? A.groundFloorHeightM - SLAB : A.firstFloorHeightM;
}

export function roomCenter(room: Room): THREE.Vector3 {
  return new THREE.Vector3(wx(room.rect.x + room.rect.w / 2), floorLevel(room.floor), wz(room.rect.z + room.rect.d / 2));
}

function inside(px: number, pz: number, r: Room["rect"]) {
  return px > r.x && px < r.x + r.w && pz > r.z && pz < r.z + r.d;
}

type Edge = "north" | "south" | "west" | "east";

function isExterior(room: Room, edge: Edge, others: Room[]): boolean {
  const { x, z, w, d } = room.rect;
  const off = 0.6;
  const samples = [0.2, 0.5, 0.8].map((t) => {
    switch (edge) {
      case "north": return [x + w * t, z - off];
      case "south": return [x + w * t, z + d + off];
      case "west": return [x - off, z + d * t];
      case "east": return [x + w + off, z + d * t];
    }
  });
  const covered = samples.filter(([px, pz]) => others.some((o) => o.id !== room.id && inside(px, pz, o.rect))).length;
  return covered < 2;
}

interface WallParts {
  solid: THREE.BufferGeometry[];
  glass: THREE.BufferGeometry[];
  frame: THREE.BufferGeometry[];
  door: THREE.BufferGeometry[];
}

/** Segmen dinding dengan bukaan kaca (sill → head) dan mullion. */
function glazedWall(parts: WallParts, edge: Edge, room: Room, y0: number, h: number, sill: number, head: number, mullionEvery = 2.2) {
  const t = A.wallThicknessM;
  const { x, z, w, d } = room.rect;
  const horizontal = edge === "north" || edge === "south";
  const len = horizontal ? w : d;
  const along0 = horizontal ? x : z;
  const fixed = edge === "north" ? z : edge === "south" ? z + d - t : edge === "west" ? x : x + w - t;
  const place = (a0: number, aLen: number, yy: number, hh: number, inset = 0, thick: number = t) => {
    if (hh <= 0.001 || aLen <= 0.001) return null;
    return horizontal
      ? boxAt(wx(a0), yy, wz(fixed + inset), aLen, hh, thick)
      : boxAt(wx(fixed + inset), yy, wz(a0), thick, hh, aLen);
  };
  const push = (arr: THREE.BufferGeometry[], g: THREE.BufferGeometry | null) => g && arr.push(g);

  const margin = Math.min(0.5, len * 0.12);
  const openA = along0 + margin;
  const openLen = len - margin * 2;
  // pilar samping bukaan
  push(parts.solid, place(along0, margin, y0, h));
  push(parts.solid, place(along0 + len - margin, margin, y0, h));
  const s = Math.min(sill, h);
  const hd = Math.min(head, h);
  push(parts.solid, place(openA, openLen, y0, s));
  if (hd > s) {
    push(parts.glass, place(openA, openLen, y0 + s, hd - s, t * 0.35, t * 0.3));
    const n = Math.max(1, Math.round(openLen / mullionEvery));
    for (let i = 0; i <= n; i++) {
      const a = openA + (openLen / n) * i - 0.04;
      push(parts.frame, place(Math.max(openA, Math.min(a, openA + openLen - 0.08)), 0.08, y0 + s, hd - s, t * 0.2, t * 0.6));
    }
    push(parts.frame, place(openA, openLen, y0 + s - 0.05, 0.08, t * 0.2, t * 0.6));
    push(parts.frame, place(openA, openLen, y0 + hd - 0.04, 0.08, t * 0.2, t * 0.6));
  }
  if (h > hd) push(parts.solid, place(openA, openLen, y0 + hd, h - hd));
}

function solidWall(parts: WallParts, edge: Edge, room: Room, y0: number, h: number) {
  const t = A.wallThicknessM;
  const { x, z, w, d } = room.rect;
  switch (edge) {
    case "north": parts.solid.push(boxAt(wx(x), y0, wz(z), w, h, t)); break;
    case "south": parts.solid.push(boxAt(wx(x), y0, wz(z + d - t), w, h, t)); break;
    case "west": parts.solid.push(boxAt(wx(x), y0, wz(z), t, h, d)); break;
    case "east": parts.solid.push(boxAt(wx(x + w - t), y0, wz(z), t, h, d)); break;
  }
}

function garageDoors(parts: WallParts, room: Room, y0: number, h: number) {
  const t = A.wallThicknessM;
  const { x, z, w, d } = room.rect;
  const doorH = Math.min(2.6, h);
  const bay = w / 4;
  for (let i = 0; i < 4; i++) {
    const bx = x + bay * i;
    parts.solid.push(boxAt(wx(bx), y0, wz(z + d - t), 0.35, h, t));
    parts.door.push(boxAt(wx(bx + 0.35), y0, wz(z + d - t * 0.7), bay - 0.35, doorH, t * 0.5));
  }
  parts.solid.push(boxAt(wx(x + w - 0.35), y0, wz(z + d - t), 0.35, h, t));
  if (h > doorH) parts.solid.push(boxAt(wx(x), y0 + doorH, wz(z + d - t), w, h - doorH, t));
}

/** Membangun dinding satu lantai. `cut` = tinggi potongan (cutaway) atau null untuk tinggi penuh. */
export function buildWalls(floor: FloorId, cut: number | null) {
  const rooms = VILLA_ROOMS.filter((r) => r.floor === floor && r.enclosed);
  const y0 = floorLevel(floor);
  const fullH = floorHeight(floor);
  const h = cut === null ? fullH : Math.min(cut, fullH);
  const parts: WallParts = { solid: [], glass: [], frame: [], door: [] };
  for (const room of rooms) {
    for (const edge of ["north", "south", "west", "east"] as Edge[]) {
      const ext = isExterior(room, edge, rooms);
      if (!ext) {
        solidWall(parts, edge, room, y0, h);
        continue;
      }
      if (room.id === "GF-GARAGE" && edge === "south") {
        garageDoors(parts, room, y0, h);
      } else if (room.kind === "bath" || room.kind === "service" || room.id === "GF-GARAGE") {
        glazedWall(parts, edge, room, y0, h, fullH - 1.3, fullH - 0.45, 1.6);
      } else if (room.id === "GF-FOYER" && edge === "south") {
        glazedWall(parts, edge, room, y0, h, 0, fullH - 0.3, 1.2);
      } else {
        glazedWall(parts, edge, room, y0, h, 0.5, fullH - 0.5);
      }
    }
  }
  return { solid: merge(parts.solid), glass: merge(parts.glass), frame: merge(parts.frame), door: merge(parts.door) };
}

/** Pelat lantai 2 dengan lubang void. */
export function buildFirstFloorSlab() {
  const shape = new THREE.Shape();
  const x0 = 2.6, x1 = 28.0, z0 = 6.6, z1 = 33.9;
  shape.moveTo(wx(x0), -wz(z0));
  shape.lineTo(wx(x1), -wz(z0));
  shape.lineTo(wx(x1), -wz(z1));
  shape.lineTo(wx(x0), -wz(z1));
  shape.closePath();
  const v = VILLA_ROOMS.find((r) => r.id === "FF-VOID")!.rect;
  const hole = new THREE.Path();
  hole.moveTo(wx(v.x), -wz(v.z));
  hole.lineTo(wx(v.x), -wz(v.z + v.d));
  hole.lineTo(wx(v.x + v.w), -wz(v.z + v.d));
  hole.lineTo(wx(v.x + v.w), -wz(v.z));
  hole.closePath();
  shape.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(shape, { depth: SLAB, bevelEnabled: false });
  g.rotateX(-Math.PI / 2);
  g.translate(0, FF_LEVEL - SLAB, 0);
  return g;
}

/** Plinth batu lantai dasar dan teras. */
export function buildPlinth() {
  const y = 0;
  const h = A.plinthM;
  return merge([
    boxAt(wx(2.0), y, wz(9.3), 27.4, h, 22.4),
    boxAt(wx(19.2), y, wz(27.3), 10.2, h, 8.4),
    boxAt(wx(13.1), y, wz(28.4), 6.0, h, 5.9),
    boxAt(wx(3.0), y, wz(5.6), 7.2, h, 3.9),
    // anak tangga teras depan
    boxAt(wx(13.6), y, wz(34.3), 5.0, h * 0.66, 0.6),
    boxAt(wx(13.9), y, wz(34.9), 4.4, h * 0.33, 0.6),
  ]);
}

/** Atap perisai utama + atap portico + kanopi garasi. Elevasi ±12.50 m hanya catatan grafis. */
export function buildRoof() {
  const o = A.roofOverhangM;
  const main = hipRoof(wx(2.2 - o), wz(6.6 - o), wx(28.0 + o), wz(31.3 + o * 0.6), ROOF_LEVEL + 0.35, A.roofRiseM);
  const portico = hipRoof(wx(12.4), wz(29.6), wx(19.8), wz(35.4), ROOF_LEVEL - 0.9, 2.6);
  const garage = hipRoof(wx(18.9), wz(31.0), wx(29.8), wz(36.2), FF_LEVEL + 0.2, 1.6);
  const fascia = merge([
    boxAt(wx(2.2 - o), ROOF_LEVEL, wz(6.6 - o), 25.8 + 2 * o, 0.35, 0.25),
    boxAt(wx(2.2 - o), ROOF_LEVEL, wz(31.3 + o * 0.6) - 0.25, 25.8 + 2 * o, 0.35, 0.25),
    boxAt(wx(2.2 - o), ROOF_LEVEL, wz(6.6 - o), 0.25, 0.35, 24.7 + o * 1.6),
    boxAt(wx(28.0 + o) - 0.25, ROOF_LEVEL, wz(6.6 - o), 0.25, 0.35, 24.7 + o * 1.6),
    // soffit/plafon overhang
    boxAt(wx(2.2 - o), ROOF_LEVEL + 0.3, wz(6.6 - o), 25.8 + 2 * o, 0.06, 24.7 + o * 1.6),
  ]);
  const roofs = merge([main, portico, garage]);
  return { roofs, fascia };
}

/** Kolom portico double-height dan balustrade balkon. */
export function buildFacadeDetails() {
  const cols: THREE.BufferGeometry[] = [];
  for (const x of [13.5, 15.3, 16.9, 18.7]) {
    const g = new THREE.CylinderGeometry(0.28, 0.32, ROOF_LEVEL - GF_LEVEL - 0.9, 12);
    g.translate(wx(x), GF_LEVEL + (ROOF_LEVEL - GF_LEVEL - 0.9) / 2, wz(34.0));
    cols.push(g);
  }
  const rail: THREE.BufferGeometry[] = [
    boxAt(wx(2.9), FF_LEVEL, wz(33.75), 24.5, 1.05, 0.06),
    boxAt(wx(2.9), FF_LEVEL, wz(31.3), 0.06, 1.05, 2.6),
    boxAt(wx(27.34), FF_LEVEL, wz(31.3), 0.06, 1.05, 2.6),
  ];
  const railTop = merge([boxAt(wx(2.9), FF_LEVEL + 1.05, wz(33.7), 24.5, 0.07, 0.14)]);
  // garasi: pelat atap datar di luar tapak lantai 2
  const garageSlab = boxAt(wx(19.2), FF_LEVEL - SLAB, wz(33.9), 10.2, SLAB, 1.8);
  return { columns: merge(cols), glassRail: merge(rail), railTop, garageSlab };
}

export function buildStairs(floor: FloorId) {
  const geoms: THREE.BufferGeometry[] = [];
  const y0 = floorLevel(floor);
  for (const s of VILLA_STAIRS.filter((st) => st.floor === floor)) {
    const steps = 12;
    const rise = floor === "GF" ? 0.32 : 0.12;
    for (let i = 0; i < steps; i++) {
      const dz = (s.rect.d / steps) * i;
      geoms.push(boxAt(wx(s.rect.x), y0, wz(s.rect.z + s.rect.d - dz - s.rect.d / steps), s.rect.w, rise * (i + 1), s.rect.d / steps));
    }
  }
  return merge(geoms);
}

/** Furnitur representatif (balok sederhana) — bukan rencana interior. */
export function buildFurniture(floor: FloorId) {
  const g: THREE.BufferGeometry[] = [];
  const y = floorLevel(floor) + 0.05;
  for (const r of VILLA_ROOMS.filter((room) => room.floor === floor)) {
    const cx = r.rect.x + r.rect.w / 2;
    const cz = r.rect.z + r.rect.d / 2;
    if (r.kind === "bedroom") {
      g.push(boxAt(wx(cx - 1.0), y, wz(r.rect.z + 0.5), 2.0, 0.55, 2.2));
      g.push(boxAt(wx(cx - 1.1), y, wz(r.rect.z + 0.3), 2.2, 1.1, 0.2));
      g.push(boxAt(wx(cx - 1.7), y, wz(r.rect.z + 0.4), 0.5, 0.5, 0.5));
      g.push(boxAt(wx(cx + 1.2), y, wz(r.rect.z + 0.4), 0.5, 0.5, 0.5));
    } else if (r.id === "GF-DINING") {
      g.push(boxAt(wx(cx - 2.2), y + 0.7, wz(cz - 0.55), 4.4, 0.08, 1.1));
      g.push(boxAt(wx(cx - 2.0), y, wz(cz - 0.4), 0.15, 0.7, 0.8));
      g.push(boxAt(wx(cx + 1.85), y, wz(cz - 0.4), 0.15, 0.7, 0.8));
      for (let i = 0; i < 5; i++) {
        g.push(boxAt(wx(cx - 2.0 + i * 0.95), y, wz(cz - 1.25), 0.5, 0.48, 0.5));
        g.push(boxAt(wx(cx - 2.0 + i * 0.95), y, wz(cz + 0.75), 0.5, 0.48, 0.5));
      }
    } else if (r.kind === "living" && r.rect.w > 5.5) {
      g.push(boxAt(wx(cx - 1.8), y, wz(cz + 0.6), 3.6, 0.45, 0.95));
      g.push(boxAt(wx(cx - 1.8), y, wz(cz + 1.35), 3.6, 0.85, 0.2));
      g.push(boxAt(wx(cx - 2.6), y, wz(cz - 1.4), 0.9, 0.45, 2.6));
      g.push(boxAt(wx(cx - 0.7), y, wz(cz - 0.9), 1.4, 0.35, 0.9));
    } else if (r.id === "GF-KITCHEN-CLEAN" || r.id === "GF-KITCHEN-SERVICE") {
      g.push(boxAt(wx(r.rect.x + 0.25), y, wz(r.rect.z + 0.4), 0.65, 0.9, r.rect.d - 0.8));
      if (r.id === "GF-KITCHEN-CLEAN") g.push(boxAt(wx(cx - 0.4), y, wz(cz - 1.2), 1.2, 0.9, 2.4));
    } else if (r.id === "FF-PRIMARY-BATH") {
      g.push(boxAt(wx(r.rect.x + 0.4), y, wz(r.rect.z + 0.4), 1.8, 0.55, 0.9));
      g.push(boxAt(wx(r.rect.x + r.rect.w - 0.8), y, wz(cz - 1), 0.55, 0.85, 2.0));
    } else if (r.kind === "bath") {
      g.push(boxAt(wx(r.rect.x + r.rect.w - 0.75), y, wz(r.rect.z + 0.4), 0.55, 0.85, 1.6));
    } else if (r.id === "FF-WALK-IN-CLOSET") {
      g.push(boxAt(wx(r.rect.x + 0.25), y, wz(r.rect.z + 0.3), r.rect.w - 0.5, 2.2, 0.6));
      g.push(boxAt(wx(cx - 0.6), y, wz(cz - 0.4), 1.2, 0.9, 0.8));
    } else if (r.id === "FF-PRAYER-ROOM") {
      g.push(boxAt(wx(cx - 1.6), y, wz(cz - 1.0), 3.2, 0.02, 2.0));
    } else if (r.id === "GF-STUDIO") {
      g.push(boxAt(wx(cx - 1.0), y + 0.72, wz(cz - 0.5), 2.0, 0.06, 0.9));
      g.push(boxAt(wx(r.rect.x + 0.3), y, wz(r.rect.z + 0.4), 0.4, 2.0, r.rect.d - 0.8));
    }
  }
  return merge(g);
}

/** Garis posisi parkir garasi. */
export function buildParkingLines() {
  const r = VILLA_ROOMS.find((room) => room.id === "GF-GARAGE")!.rect;
  const g: THREE.BufferGeometry[] = [];
  for (let i = 1; i < 4; i++) g.push(boxAt(wx(r.x + (r.w / 4) * i - 0.05), GF_LEVEL + 0.06, wz(r.z + 1.2), 0.1, 0.01, r.d - 2.4));
  return merge(g);
}
