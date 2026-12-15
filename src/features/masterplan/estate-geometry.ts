import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { DISTRICTS, PLAN_VIEWBOX, ROADS, WATER, pointInPolygon } from "@/content/estate";
import type { District, DistrictCategory, PlanPoint } from "@/content/types";
import { mulberry32 } from "@/features/scene/geometry";
import type { TreeInstance } from "@/features/scene/Trees";

/** Grid masterplan → dunia 3D. 1 unit grid ≈ 1 m konseptual. Pusat grid = origin. */
export const CX = PLAN_VIEWBOX.width / 2;
export const CZ = PLAN_VIEWBOX.height / 2;
export const toWorld = ([x, y]: PlanPoint): [number, number] => [x - CX, y - CZ];

export function shapeFromPolygon(points: readonly PlanPoint[]): THREE.Shape {
  const s = new THREE.Shape();
  points.forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
  s.closePath();
  return s;
}

/** Bentuk ditarik (extrude) lalu diputar agar rata di bidang XZ, dari y=0 sampai y=depth. */
export function plateGeometry(shapes: THREE.Shape | THREE.Shape[], depth: number): THREE.BufferGeometry {
  const g = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: false, curveSegments: 18 });
  g.rotateX(Math.PI / 2);
  g.translate(-CX, depth, -CZ);
  return g;
}

function parsePathPoints(d: string, divisions = 40): PlanPoint[][] {
  const data = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
  const out: PlanPoint[][] = [];
  for (const p of data.paths) {
    for (const sub of p.subPaths) {
      out.push(sub.getPoints(divisions).map((v) => [v.x, v.y] as PlanPoint));
    }
  }
  return out;
}

export function waterShapes(): THREE.Shape[] {
  const shapes: THREE.Shape[] = [];
  for (const w of WATER) {
    const data = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${w.d}"/></svg>`);
    for (const p of data.paths) shapes.push(...p.toShapes());
  }
  return shapes;
}

/** Pita jalan datar dari polyline. */
export function roadGeometry(kind: "primary" | "secondary"): THREE.BufferGeometry {
  const pos: number[] = [];
  const width = kind === "primary" ? 14 : 8;
  for (const road of ROADS.filter((r) => r.kind === kind)) {
    for (const pts of parsePathPoints(road.d, 60)) {
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, az] = toWorld(pts[i]);
        const [bx, bz] = toWorld(pts[i + 1]);
        const dx = bx - ax;
        const dz = bz - az;
        const len = Math.hypot(dx, dz) || 1;
        const nx = (-dz / len) * (width / 2);
        const nz = (dx / len) * (width / 2);
        const y = 1.6;
        pos.push(ax + nx, y, az + nz, bx + nx, y, bz + nz, bx - nx, y, bz - nz);
        pos.push(ax + nx, y, az + nz, bx - nx, y, bz - nz, ax - nx, y, az - nz);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

const roadSamples: PlanPoint[] = ROADS.flatMap((r) => parsePathPoints(r.d, 80).flat());
const waterPolys: PlanPoint[][] = WATER.flatMap((w) => parsePathPoints(w.d, 40));

function nearRoad([x, y]: PlanPoint, clearance: number) {
  for (const [rx, ry] of roadSamples) if (Math.abs(rx - x) < clearance && Math.abs(ry - y) < clearance && Math.hypot(rx - x, ry - y) < clearance) return true;
  return false;
}
function inWater(p: PlanPoint) {
  return waterPolys.some((poly) => pointInPolygon(p, poly));
}

function insetOk(p: PlanPoint, poly: readonly PlanPoint[], margin: number) {
  const [x, y] = p;
  const probes: PlanPoint[] = [
    [x + margin, y],
    [x - margin, y],
    [x, y + margin],
    [x, y - margin],
  ];
  return probes.every((q) => pointInPolygon(q, poly));
}

export interface BuildingInstance {
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
  rot: number;
  color: string;
  roof: boolean;
  districtId: string;
  /** Jenis bangunan (model ilustratif di public/models/estate/buildings.glb). */
  category: DistrictCategory;
  dome?: boolean;
}

const BUILDING_RULES: Partial<Record<DistrictCategory, { spacing: number; w: number; d: number; h: [number, number]; color: string; roof: boolean; margin: number }>> = {
  villa: { spacing: 30, w: 17, d: 15, h: [7, 8], color: "#efe8dc", roof: true, margin: 14 },
  townhouse: { spacing: 20, w: 15, d: 9, h: [8, 9], color: "#e9dfcd", roof: true, margin: 10 },
  apartment: { spacing: 44, w: 20, d: 16, h: [28, 40], color: "#e4ddd1", roof: false, margin: 16 },
  retail: { spacing: 24, w: 16, d: 12, h: [7, 10], color: "#e6d3bb", roof: false, margin: 10 },
  club: { spacing: 34, w: 24, d: 16, h: [7, 9], color: "#eceae4", roof: true, margin: 12 },
  education: { spacing: 38, w: 30, d: 16, h: [10, 12], color: "#e7e2ea", roof: false, margin: 14 },
  health: { spacing: 40, w: 26, d: 18, h: [10, 12], color: "#ece2df", roof: false, margin: 14 },
  staff: { spacing: 24, w: 14, d: 10, h: [7, 8], color: "#e2ded6", roof: true, margin: 10 },
};

export function buildEstateInstances(density: number) {
  const rand = mulberry32(2026);
  const buildings: BuildingInstance[] = [];
  const trees: TreeInstance[] = [];

  const scatterIn = (d: District, spacing: number, cb: (p: PlanPoint) => void) => {
    const xs = d.polygon.map((p) => p[0]);
    const ys = d.polygon.map((p) => p[1]);
    for (let x = Math.min(...xs); x < Math.max(...xs); x += spacing) {
      for (let y = Math.min(...ys); y < Math.max(...ys); y += spacing) {
        cb([x + (rand() - 0.5) * spacing * 0.35, y + (rand() - 0.5) * spacing * 0.35]);
      }
    }
  };

  for (const d of DISTRICTS) {
    const rule = BUILDING_RULES[d.category];
    if (rule) {
      scatterIn(d, rule.spacing, (p) => {
        if (!insetOk(p, d.polygon, rule.margin) || nearRoad(p, rule.spacing * 0.42) || inWater(p)) return;
        const [x, z] = toWorld(p);
        buildings.push({
          x,
          z,
          w: rule.w * (0.9 + rand() * 0.2),
          d: rule.d * (0.9 + rand() * 0.2),
          h: rule.h[0] + rand() * (rule.h[1] - rule.h[0]),
          rot: d.category === "townhouse" ? 0.1 : (rand() - 0.5) * 0.5,
          color: rule.color,
          roof: rule.roof,
          districtId: d.id,
          category: d.category,
        });
        if (d.category === "villa" && rand() < 0.9 * density) {
          trees.push({ x: x + (rand() - 0.5) * 20, z: z + 12 + rand() * 4, kind: rand() > 0.8 ? "palm" : "canopy", scale: 3 + rand() * 1.5, hue: rand() });
        }
      });
    }
    if (d.category === "worship") {
      const [x, z] = toWorld(d.labelAt);
      buildings.push({ x, z: z + 12, w: 22, d: 22, h: 10, rot: 0, color: "#efe6cf", roof: false, districtId: d.id, category: "worship", dome: true });
    }
    if (d.category === "green") {
      scatterIn(d, 16, (p) => {
        if (!insetOk(p, d.polygon, 6) || inWater(p) || nearRoad(p, 9) || rand() > 0.75 * density + 0.15) return;
        const [x, z] = toWorld(p);
        trees.push({ x, z, kind: rand() > 0.88 ? "palm" : "canopy", scale: 3.2 + rand() * 2, hue: rand() });
      });
    }
  }
  // Koridor hijau di luar distrik (di dalam batas kawasan)
  for (let i = 0; i < 520 * density; i++) {
    const p: PlanPoint = [60 + rand() * 1080, 60 + rand() * 800];
    if (DISTRICTS.some((d) => pointInPolygon(p, d.polygon)) || nearRoad(p, 10) || inWater(p)) continue;
    const [x, z] = toWorld(p);
    trees.push({ x, z, kind: rand() > 0.9 ? "palm" : "canopy", scale: 3 + rand() * 2.4, hue: rand() });
  }
  return { buildings, trees };
}

export function districtFocusPose(d: District): [number, number, number, number, number, number] {
  const xs = d.polygon.map((p) => p[0]);
  const ys = d.polygon.map((p) => p[1]);
  const extent = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const [cx, cz] = toWorld([(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]);
  const dist = Math.max(160, extent * 1.15);
  return [cx + dist * 0.25, dist * 0.75, cz + dist * 0.85, cx, 0, cz];
}
