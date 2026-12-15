"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { PLOT, VILLA_ROOMS } from "@/content/villa";
import { boxAt, merge, mulberry32 } from "@/features/scene/geometry";
import { Trees, type TreeInstance } from "@/features/scene/Trees";
import { useAnimatedWater, useWaterMaterial } from "@/features/scene/Water";
import { contactShadowMaterial, footprintShadowTexture, surfaceMaterial } from "@/features/scene/materials";
import type { LightingPreset } from "@/features/scene/quality";
import { wx, wz } from "./villa-geometry";

function buildTrees(density: number): TreeInstance[] {
  const rand = mulberry32(1987);
  const out: TreeInstance[] = [];
  const add = (x: number, z: number, kind: TreeInstance["kind"], scale: number) =>
    out.push({ x: wx(x), z: wz(z), kind, scale, hue: rand() });
  // Pohon kanopi di tepi kiri, kanan, belakang (mengikuti blueprint/site plan)
  for (let z = 2.5; z < 37; z += 3.6) {
    add(0.9 + rand() * 0.4, z + rand(), "canopy", 0.85 + rand() * 0.35);
    if (z < 24) add(29.1 - rand() * 0.3, z + rand(), "canopy", 0.85 + rand() * 0.35);
  }
  for (let x = 4; x < 27; x += 3.4) add(x + rand(), 0.9 + rand() * 0.4, "canopy", 0.85 + rand() * 0.4);
  // Palem di sekitar kolam dan pintu masuk
  for (const [x, z] of [[9.6, 2.8], [24.1, 2.6], [9.6, 7.4], [24.1, 7.6], [6.0, 37.2], [24.5, 37.6]] as const)
    add(x, z, "palm", 0.9 + rand() * 0.25);
  // Pohon penanda di halaman depan
  add(3.6, 35.6, "canopy", 1.2);
  add(26.6, 38.8, "shrub", 0.9);
  // Semak di sepanjang plinth dan batas lahan
  for (let x = 2.3; x < 12.5; x += 0.9) add(x, 32.2 + rand() * 0.3, "shrub", 0.45 + rand() * 0.2);
  for (let z = 10; z < 31; z += 1.1) add(1.9, z, "shrub", 0.42 + rand() * 0.2);
  for (let x = 0.8; x < 29.5; x += 1.0) {
    if (x > 7.2 && x < 23.6) continue; // bukaan jalan masuk
    add(x, 39.4, "shrub", 0.5 + rand() * 0.15);
  }
  for (let x = 10.6; x < 23.2; x += 1.0) add(x, 8.7, "shrub", 0.35 + rand() * 0.1);
  // Konteks: kanopi di luar lahan
  const ctx = Math.round(120 * density);
  for (let i = 0; i < ctx; i++) {
    const a = rand() * Math.PI * 2;
    const r = 34 + rand() * 70;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (z > 18 && Math.abs(x) < 14) continue; // jalan lingkungan di depan
    out.push({ x, z, kind: rand() > 0.85 ? "palm" : "canopy", scale: 1.0 + rand() * 1.1, hue: rand() });
  }
  return out;
}

function useGroundMaterials(detail: boolean) {
  return useMemo(() => {
    const k = detail ? 1 : 0;
    return {
      context: surfaceMaterial("#5f6b40", { pattern: "mottle", secondary: "#777a4a", scale: 3.5, tone: 0.2, bump: 0.02 * k, ...(detail ? { pbr: "grass" as const, pbrScale: 9, pbrStrength: 0.45, pbrNormal: 0.5 } : {}) }, { roughness: 1 }),
      lawn: surfaceMaterial("#66773f", { pattern: "mottle", secondary: "#7d8a4c", scale: 1.6, tone: 0.15, bump: 0.02 * k, ...(detail ? { pbr: "grass" as const, pbrScale: 4, pbrStrength: 0.5, pbrNormal: 0.5 } : {}) }, { roughness: 1 }),
      road: surfaceMaterial("#4d4c49", { scale: 0.7, tone: 0.24, rough: 0.2, bump: 0.006 * k }, { roughness: 0.9 }),
      coping: surfaceMaterial("#cbc1ad", { pattern: "grid", spacing: 0.6, joint: 0.22, scale: 1.3, tone: 0.14, bump: 0.006 * k }, { roughness: 0.7 }),
      wall: surfaceMaterial("#c5bcaa", { scale: 1.5, tone: 0.1, bump: 0.006 * k, aoStrength: 0.3 }, { roughness: 0.93 }),
      drive: surfaceMaterial("#a99f8d", { pattern: "grid", spacing: 0.5, joint: 0.26, scale: 0.8, tone: 0.12, bump: 0.008 * k, ...(detail ? { pbr: "paving" as const, pbrScale: 2, pbrStrength: 0.6, pbrNormal: 0.4 } : {}) }, { roughness: 0.85, side: THREE.DoubleSide }),
      planter: surfaceMaterial("#586b39", { pattern: "mottle", secondary: "#74824a", scale: 0.8, tone: 0.25, bump: 0.02 * k }, { roughness: 1 }),
    };
  }, [detail]);
}

export function VillaLandscape({
  animate,
  density = 1,
  shadows = true,
  detail = true,
  lighting,
}: {
  animate: boolean;
  density?: number;
  shadows?: boolean;
  detail?: boolean;
  lighting: LightingPreset;
}) {
  const trees = useMemo(() => buildTrees(density), [density]);
  const pool = VILLA_ROOMS.find((r) => r.id === "GF-POOL")!.rect;
  const water = useWaterMaterial(lighting, { edge: 1 });
  useAnimatedWater(water, animate);
  const ground = useGroundMaterials(detail);
  useEffect(() => () => Object.values(ground).forEach((m) => m.dispose()), [ground]);

  // Oklusi lembut di sekeliling tapak bangunan (dipanggang sekali, tanpa pass render tambahan).
  const contact = useMemo(() => {
    const rects = VILLA_ROOMS.filter((r) => r.floor === "GF" && r.kind !== "water").map((r) => ({
      x: wx(r.rect.x) - 0.3,
      z: wz(r.rect.z) - 0.3,
      w: r.rect.w + 0.6,
      d: r.rect.d + 0.6,
    }));
    const texture = footprintShadowTexture(rects, { width: PLOT.widthM + 8, depth: PLOT.depthM + 8 }, 2.6);
    return { texture, material: contactShadowMaterial(texture, 0.5) };
  }, []);
  useEffect(
    () => () => {
      contact.texture.dispose();
      contact.material.dispose();
    },
    [contact],
  );

  const hard = useMemo(() => {
    const coping = merge([
      boxAt(wx(pool.x - 0.6), 0, wz(pool.z - 0.6), pool.w + 1.2, 0.32, 0.6),
      boxAt(wx(pool.x - 0.6), 0, wz(pool.z + pool.d), pool.w + 1.2, 0.32, 0.6),
      boxAt(wx(pool.x - 0.6), 0, wz(pool.z), 0.6, 0.32, pool.d),
      boxAt(wx(pool.x + pool.w), 0, wz(pool.z), 0.6, 0.32, pool.d),
      // deck kolam
      boxAt(wx(pool.x - 0.6), 0, wz(pool.z + pool.d + 0.6), pool.w + 1.2, 0.12, 1.2),
      // jalan setapak samping
      boxAt(wx(10.4), 0, wz(31.7), 2.6, 0.05, 3.0),
      // driveway garasi
      boxAt(wx(19.2), 0, wz(35.7), 10.2, 0.06, 4.3),
    ]);
    const wall = merge([
      boxAt(wx(0), 0, wz(0), PLOT.widthM, 1.1, 0.22),
      boxAt(wx(0), 0, wz(0), 0.22, 1.1, PLOT.depthM),
      boxAt(wx(PLOT.widthM - 0.22), 0, wz(0), 0.22, 1.1, PLOT.depthM),
    ]);
    const drive = new THREE.RingGeometry(3.2, 6.6, 40, 1, Math.PI, Math.PI);
    drive.rotateX(-Math.PI / 2);
    drive.translate(wx(15.3), 0.04, wz(40));
    const planter = new THREE.CylinderGeometry(3.0, 3.1, 0.35, 32, 1, false, 0, Math.PI * 2);
    planter.translate(wx(15.3), 0.17, wz(39.6));
    return { coping, wall, drive, planter };
  }, [pool]);

  return (
    <group>
      {/* tanah konteks */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 0]} receiveShadow material={ground.context} renderOrder={20}>
        <circleGeometry args={[700, 48]} />
      </mesh>
      {/* jalan lingkungan di depan lahan */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.005, wz(46)]} receiveShadow material={ground.road}>
        <planeGeometry args={[220, 9]} />
      </mesh>
      {/* rumput lahan */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.0, 0]} receiveShadow material={ground.lawn} renderOrder={10}>
        <planeGeometry args={[PLOT.widthM, PLOT.depthM]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.016, 0]} material={contact.material} renderOrder={1}>
        <planeGeometry args={[PLOT.widthM + 8, PLOT.depthM + 8]} />
      </mesh>
      <mesh geometry={hard.coping} material={ground.coping} receiveShadow castShadow />
      <mesh geometry={hard.wall} material={ground.wall} receiveShadow castShadow={shadows} />
      <mesh geometry={hard.drive} material={ground.drive} receiveShadow />
      <mesh geometry={hard.planter} material={ground.planter} receiveShadow castShadow />
      {/* air kolam */}
      <mesh rotation-x={-Math.PI / 2} position={[wx(pool.x + pool.w / 2), 0.22, wz(pool.z + pool.d / 2)]} material={water}>
        <planeGeometry args={[pool.w, pool.d]} />
      </mesh>
      <Trees items={trees} animate={animate} castShadow={shadows} contactShadows realistic={detail} />
    </group>
  );
}
