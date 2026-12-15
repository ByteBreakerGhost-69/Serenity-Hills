"use client";

import { useGLTF } from "@react-three/drei";
import { Suspense, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import type { DistrictCategory } from "@/content/types";
import { SceneErrorBoundary } from "@/features/scene/SceneShell";
import { bakedGeometry, glbMeshes } from "@/features/scene/glb-utils";
import type { BuildingInstance } from "./estate-geometry";

export const ESTATE_BUILDINGS_GLB = "/models/estate/buildings.glb";

/** Ukuran model referensi (scripts/blender/build_estate_buildings.py): lebar, kedalaman, tinggi acuan massing. */
const REF: Partial<Record<DistrictCategory, [number, number, number]>> = {
  villa: [17, 15, 7.5],
  townhouse: [15, 9, 8.5],
  apartment: [20, 16, 34],
  retail: [16, 12, 8.5],
  club: [24, 16, 8],
  education: [30, 16, 11],
  health: [26, 18, 11],
  staff: [14, 10, 7.5],
  worship: [22, 22, 10],
};

interface Part {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  plaster: boolean;
}

function useBuildingParts() {
  const gltf = useGLTF(ESTATE_BUILDINGS_GLB, false, true);
  return useMemo(() => {
    const parts: Partial<Record<DistrictCategory, Part[]>> = {};
    for (const mesh of glbMeshes(gltf.scenes)) {
      const [cat, mat] = mesh.name.split("__") as [DistrictCategory, string];
      if (!REF[cat]) continue;
      const material = (mesh.material as THREE.MeshStandardMaterial).clone();
      if (mat === "roof") material.side = THREE.DoubleSide;
      (parts[cat] ??= []).push({ geometry: bakedGeometry(mesh), material, plaster: mat === "plaster" || mat === "slab" });
    }
    return parts;
  }, [gltf]);
}

const BIG = new Set<DistrictCategory>(["apartment", "club", "education", "health", "worship", "retail"]);

const m4 = new THREE.Matrix4();
const q = new THREE.Quaternion();
const p = new THREE.Vector3();
const s = new THREE.Vector3();
const c = new THREE.Color();
const UP = new THREE.Vector3(0, 1, 0);
const DIM = new THREE.Color("#b9b6ad");

function PartInstances({ part, items, selectedDistrict, shadows }: { part: Part; items: BuildingInstance[]; selectedDistrict: string | null; shadows: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    items.forEach((b, i) => {
      const [w, d, h] = REF[b.category]!;
      const lift = b.districtId === selectedDistrict ? 0.3 : 0;
      q.setFromAxisAngle(UP, b.rot);
      m4.compose(p.set(b.x, 1.2 + lift, b.z), q, s.set(b.w / w, b.h / h, b.d / d));
      mesh.setMatrixAt(i, m4);
      if (part.plaster) {
        c.set("#ffffff");
        if (selectedDistrict && b.districtId !== selectedDistrict) c.lerp(DIM, 0.45);
        mesh.setColorAt(i, c);
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items, selectedDistrict, part.plaster]);
  return <instancedMesh ref={ref} args={[part.geometry, part.material, items.length]} castShadow={shadows} receiveShadow />;
}

function GlbBuildings({ items, selectedDistrict, shadows }: { items: BuildingInstance[]; selectedDistrict: string | null; shadows: boolean }) {
  const parts = useBuildingParts();
  const byCat = useMemo(() => {
    const g: Partial<Record<DistrictCategory, BuildingInstance[]>> = {};
    for (const b of items) if (REF[b.category]) (g[b.category] ??= []).push(b);
    return g;
  }, [items]);
  return (
    <group>
      {(Object.keys(byCat) as DistrictCategory[]).flatMap((cat) =>
        (parts[cat] ?? []).map((part, i) => (
          // Hanya bangunan besar yang memberi bayangan; ratusan rumah kecil cukup menerima (hemat pass bayangan).
          <PartInstances key={`${cat}-${i}`} part={part} items={byCat[cat]!} selectedDistrict={selectedDistrict} shadows={shadows && BIG.has(cat)} />
        )),
      )}
    </group>
  );
}

/**
 * Bangunan kawasan ilustratif (atap, jendela, balkon, kanopi) dari GLB Blender; massing balok sebagai
 * `fallback` untuk preset Ringan, saat memuat, atau bila GLB gagal.
 */
export function EstateBuildings({
  realistic,
  fallback,
  ...props
}: {
  items: BuildingInstance[];
  selectedDistrict: string | null;
  shadows: boolean;
  realistic: boolean;
  fallback: ReactNode;
}) {
  if (!realistic) return <>{fallback}</>;
  return (
    <SceneErrorBoundary fallback={() => fallback}>
      <Suspense fallback={fallback}>
        <GlbBuildings {...props} />
      </Suspense>
    </SceneErrorBoundary>
  );
}
