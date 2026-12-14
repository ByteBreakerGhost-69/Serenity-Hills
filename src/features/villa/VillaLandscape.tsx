"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { PLOT, VILLA_ROOMS } from "@/content/villa";
import { boxAt, merge, mulberry32 } from "@/features/scene/geometry";
import { Trees, type TreeInstance } from "@/features/scene/Trees";
import { useAnimatedWater, useWaterMaterial } from "@/features/scene/Water";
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

export function VillaLandscape({ animate, density = 1, shadows = true }: { animate: boolean; density?: number; shadows?: boolean }) {
  const trees = useMemo(() => buildTrees(density), [density]);
  const pool = VILLA_ROOMS.find((r) => r.id === "GF-POOL")!.rect;
  const water = useWaterMaterial("#1d5e6b", "#6fb6bd");
  useAnimatedWater(water, animate);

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
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.02, 0]} receiveShadow>
        <circleGeometry args={[260, 48]} />
        <meshStandardMaterial color="#76845e" roughness={1} />
      </mesh>
      {/* jalan lingkungan di depan lahan */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.005, wz(46)]} receiveShadow>
        <planeGeometry args={[220, 9]} />
        <meshStandardMaterial color="#5f5f5a" roughness={0.95} />
      </mesh>
      {/* rumput lahan */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.0, 0]} receiveShadow>
        <planeGeometry args={[PLOT.widthM, PLOT.depthM]} />
        <meshStandardMaterial color="#8a9a69" roughness={1} />
      </mesh>
      <mesh geometry={hard.coping} receiveShadow castShadow>
        <meshStandardMaterial color="#d8cfbf" roughness={0.9} />
      </mesh>
      <mesh geometry={hard.wall} receiveShadow castShadow={shadows}>
        <meshStandardMaterial color="#cfc6b6" roughness={0.95} />
      </mesh>
      <mesh geometry={hard.drive} receiveShadow>
        <meshStandardMaterial color="#b7ad9c" roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={hard.planter} receiveShadow castShadow>
        <meshStandardMaterial color="#6f7d55" roughness={1} />
      </mesh>
      {/* air kolam */}
      <mesh
        rotation-x={-Math.PI / 2}
        position={[wx(pool.x + pool.w / 2), 0.22, wz(pool.z + pool.d / 2)]}
        material={water}
      >
        <planeGeometry args={[pool.w, pool.d]} />
      </mesh>
      <Trees items={trees} animate={animate} castShadow={shadows} />
    </group>
  );
}
