import type { FloorId, Room } from "@/content/types";
import { VILLA_ROOMS } from "@/content/villa";
import { floorLevel, wx, wz } from "./villa-geometry";

/** Jenis furnitur di public/models/furniture/furniture.glb (scripts/blender/build_furniture.py). */
export type FurnitureProp =
  | "sofa"
  | "armchair"
  | "coffee_table"
  | "sideboard"
  | "plant"
  | "dining_table"
  | "dining_chair"
  | "bed"
  | "nightstand"
  | "wardrobe"
  | "bathtub"
  | "vanity"
  | "kitchen_run"
  | "kitchen_island"
  | "desk"
  | "rug"
  | "outdoor_set";

export interface FurniturePlacement {
  prop: FurnitureProp;
  /** Posisi dunia (meter), dasar furnitur. */
  x: number;
  y: number;
  z: number;
  /** Rotasi sumbu Y; 0 = muka menghadap depan villa (+z). */
  rot: number;
  /** Panjang modul memanjang (kabinet dapur, lemari), meter. */
  length?: number;
  roomId: string;
}

const HALF_PI = Math.PI / 2;

/**
 * Tata letak furnitur ilustratif per ruang — dibaca dari ukuran persegi ruang, bukan rencana interior.
 * Furnitur hanya mengisi ruang yang jenisnya jelas di blueprint (kamar, makan, keluarga, dapur, kamar mandi, dst.).
 */
function placeRoom(r: Room): Omit<FurniturePlacement, "y" | "roomId">[] {
  const { x, z, w, d } = r.rect;
  const cx = x + w / 2;
  const cz = z + d / 2;
  const P = (prop: FurnitureProp, px: number, pz: number, rot = 0, length?: number) => ({ prop, x: wx(px), z: wz(pz), rot, length });
  const out: ReturnType<typeof P>[] = [];

  if (r.kind === "bedroom") {
    out.push(P("bed", cx, z + 0.25 + 1.15));
    out.push(P("nightstand", cx - 1.45, z + 0.45), P("nightstand", cx + 1.45, z + 0.45));
    if (d > 6) out.push(P("wardrobe", x + 0.35, z + d - 1.6, HALF_PI, 2));
    if (w > 6) out.push(P("armchair", x + w - 0.8, z + d - 1.2, -HALF_PI * 0.5), P("plant", x + w - 0.5, z + d - 0.5));
    return out;
  }
  switch (r.id) {
    case "GF-DINING":
      out.push(P("dining_table", cx, cz));
      for (const dx of [-0.8, 0, 0.8]) out.push(P("dining_chair", cx + dx, cz - 0.75, 0), P("dining_chair", cx + dx, cz + 0.75, Math.PI));
      out.push(P("sideboard", cx, z + 0.35), P("plant", x + 0.6, z + 0.6), P("plant", x + w - 0.6, z + 0.6));
      return out;
    case "GF-LIVING-FAMILY":
    case "GF-LIVING-FORMAL":
    case "FF-FAMILY-LOUNGE":
      out.push(P("sofa", cx, cz + 1.1, Math.PI));
      out.push(P("coffee_table", cx, cz));
      out.push(P("armchair", cx - 1.0, cz - 1.3, 0.25), P("armchair", cx + 1.0, cz - 1.3, -0.25));
      out.push(P("sideboard", cx, z + 0.35), P("plant", x + 0.55, z + 0.55), P("plant", x + w - 0.55, z + d - 0.55));
      return out;
    case "GF-KITCHEN-CLEAN":
      out.push(P("kitchen_run", x + 0.33, cz, HALF_PI, d - 0.8));
      out.push(P("kitchen_island", cx + 0.5, cz, HALF_PI));
      return out;
    case "GF-KITCHEN-SERVICE":
      out.push(P("kitchen_run", x + 0.33, cz, HALF_PI, d - 0.8), P("kitchen_run", cx, z + 0.33, 0, w - 1.2));
      return out;
    case "GF-STUDIO":
      out.push(P("desk", cx, cz - 0.4, 0), P("wardrobe", x + 0.32, cz, HALF_PI, d - 1.2), P("armchair", x + w - 0.9, z + d - 1.0, -HALF_PI), P("plant", x + w - 0.5, z + 0.5));
      return out;
    case "FF-PRIMARY-BATH":
      out.push(P("bathtub", x + 0.45 + 0.85, z + 0.45 + 0.4), P("vanity", x + w - 0.3, cz + 0.6, -HALF_PI));
      return out;
    case "FF-WALK-IN-CLOSET":
      out.push(P("wardrobe", cx, z + 0.32, 0, w - 0.6), P("wardrobe", cx, z + d - 0.32, Math.PI, w - 0.6));
      return out;
    case "FF-PRAYER-ROOM":
      out.push(P("rug", cx, cz));
      return out;
    case "GF-REAR-TERRACE":
      out.push(P("outdoor_set", cx, cz), P("plant", x + 0.5, z + 0.5), P("plant", x + w - 0.5, z + 0.5));
      return out;
    case "FF-BALCONY":
      out.push(P("outdoor_set", x + 4, cz, Math.PI), P("outdoor_set", x + w - 4, cz, Math.PI));
      return out;
  }
  if (r.kind === "bath") out.push(P("vanity", x + w - 0.3, z + 1.0, -HALF_PI));
  return out;
}

export function furnitureLayout(floor: FloorId): FurniturePlacement[] {
  const y = floorLevel(floor) + 0.05;
  return VILLA_ROOMS.filter((r) => r.floor === floor).flatMap((r) => placeRoom(r).map((p) => ({ ...p, y, roomId: r.id })));
}
