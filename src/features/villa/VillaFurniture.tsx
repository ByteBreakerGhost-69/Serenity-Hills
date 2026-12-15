"use client";

import { useGLTF } from "@react-three/drei";
import { Suspense, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import type { FloorId } from "@/content/types";
import { SceneErrorBoundary } from "@/features/scene/SceneShell";
import { bakedGeometry, glbMeshes } from "@/features/scene/glb-utils";
import { furnitureLayout, type FurnitureProp, type FurniturePlacement } from "./furniture-layout";

export const FURNITURE_GLB = "/models/furniture/furniture.glb";

const PROPS = new Set<string>([
  "sofa", "armchair", "coffee_table", "sideboard", "plant", "dining_table", "dining_chair", "bed", "nightstand",
  "wardrobe", "bathtub", "vanity", "kitchen_run", "kitchen_island", "desk", "rug", "outdoor_set",
]);

interface Part {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
}

function useFurnitureParts() {
  const gltf = useGLTF(FURNITURE_GLB, false, true);
  return useMemo(() => {
    const parts: Partial<Record<FurnitureProp, Part[]>> = {};
    for (const mesh of glbMeshes(gltf.scenes)) {
      // mesh ber-banyak-material menjadi beberapa anak; nama jenis ada di node induk
      let n: THREE.Object3D | null = mesh;
      while (n && !PROPS.has(n.name)) n = n.parent;
      if (!n) continue;
      (parts[n.name as FurnitureProp] ??= []).push({ geometry: bakedGeometry(mesh), material: mesh.material as THREE.Material });
    }
    return parts;
  }, [gltf]);
}

const m4 = new THREE.Matrix4();
const q = new THREE.Quaternion();
const p = new THREE.Vector3();
const s = new THREE.Vector3();
const Y = new THREE.Vector3(0, 1, 0);

function PropInstances({ part, items }: { part: Part; items: FurniturePlacement[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    items.forEach((it, i) => {
      q.setFromAxisAngle(Y, it.rot);
      m4.compose(p.set(it.x, it.y, it.z), q, s.set(it.length ?? 1, 1, 1));
      mesh.setMatrixAt(i, m4);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);
  // Furnitur ada di dalam ruang beratap: hanya menerima bayangan (pass bayangan mahal untuk ratusan detail kecil).
  return <instancedMesh ref={ref} args={[part.geometry, part.material, items.length]} receiveShadow />;
}

function FurnitureInstances({ floor }: { floor: FloorId }) {
  const parts = useFurnitureParts();
  const groups = useMemo(() => {
    const g: Partial<Record<FurnitureProp, FurniturePlacement[]>> = {};
    for (const it of furnitureLayout(floor)) (g[it.prop] ??= []).push(it);
    return g;
  }, [floor]);
  return (
    <group>
      {(Object.keys(groups) as FurnitureProp[]).flatMap((prop) =>
        (parts[prop] ?? []).map((part, i) => <PropInstances key={`${prop}-${i}`} part={part} items={groups[prop]!} />),
      )}
    </group>
  );
}

/** Furnitur realistis (CC0 Poly Haven + model Blender) per lantai; `fallback` = balok sederhana (preset Ringan / memuat). */
export function VillaFurniture({ floor, realistic, fallback }: { floor: FloorId; realistic: boolean; fallback: ReactNode }) {
  if (!realistic) return <>{fallback}</>;
  return (
    <SceneErrorBoundary fallback={() => fallback}>
      <Suspense fallback={fallback}>
        <FurnitureInstances floor={floor} />
      </Suspense>
    </SceneErrorBoundary>
  );
}
