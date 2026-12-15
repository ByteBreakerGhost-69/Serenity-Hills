"use client";

import { useFrame } from "@react-three/fiber";
import { memo, Suspense, useLayoutEffect, useMemo, useRef } from "react";
import { useGLTF } from "@react-three/drei";
import { SceneErrorBoundary } from "./SceneShell";
import { bakedGeometry, glbMeshes } from "./glb-utils";
import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { contactShadowMaterial, getNoiseTexture, radialShadowTexture, surfaceMaterial } from "./materials";

export interface TreeInstance {
  x: number;
  z: number;
  y?: number;
  scale: number;
  kind: "canopy" | "palm" | "shrub";
  hue?: number;
}

type WindMaterial = THREE.MeshStandardMaterial & { userData: { shader?: { uniforms: { uTime: { value: number } } } } };

/** Material dengan goyangan angin di vertex shader (murah, satu uniform waktu). */
function makeWindMaterial(color: string, strength: number): WindMaterial {
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.82 }) as WindMaterial;
  mat.onBeforeCompile = (shader) => {
    // Variasi gelap-terang daun agar tajuk tidak rata.
    shader.uniforms.uLeafNoise = { value: getNoiseTexture() };
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D uLeafNoise;\nvarying vec3 vLeafP;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
vec3 leafW = abs(cross(dFdx(vLeafP), dFdy(vLeafP)));
leafW = pow(leafW / max(leafW.x + leafW.y + leafW.z, 1e-6), vec3(3.0));
leafW /= max(leafW.x + leafW.y + leafW.z, 1e-6);
float leafCluster = texture2D(uLeafNoise, vLeafP.zy * 0.55).r * leafW.x + texture2D(uLeafNoise, vLeafP.xz * 0.55).r * leafW.y + texture2D(uLeafNoise, vLeafP.xy * 0.55).r * leafW.z;
float leafSpeck = texture2D(uLeafNoise, vLeafP.zy * 1.5).a * leafW.x + texture2D(uLeafNoise, vLeafP.xz * 1.5).a * leafW.y + texture2D(uLeafNoise, vLeafP.xy * 1.5).a * leafW.z;
diffuseColor.rgb *= 0.55 + leafCluster * 0.75 + (leafSpeck - 0.5) * 0.45;
diffuseColor.rgb *= 0.72 + 0.28 * smoothstep(-0.6, 1.2, vLeafP.y);`,
      );
    shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vLeafP;");
    shader.uniforms.uTime = { value: 0 };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uTime;")
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
vLeafP = position;
#ifdef USE_INSTANCING
  vLeafP += instanceMatrix[3].xyz * 0.37;
#endif
#ifdef USE_INSTANCING
  float phase = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.23;
#else
  float phase = 0.0;
#endif
  float sway = sin(uTime * 1.1 + phase) * 0.6 + sin(uTime * 2.3 + phase * 1.7) * 0.25;
  float h = max(position.y, 0.0);
  transformed.x += sway * ${strength.toFixed(3)} * h;
  transformed.z += cos(uTime * 0.9 + phase) * ${(strength * 0.6).toFixed(3)} * h;`,
      );
    mat.userData.shader = shader as unknown as { uniforms: { uTime: { value: number } } };
  };
  return mat;
}

function useInstances(mesh: React.RefObject<THREE.InstancedMesh | null>, items: TreeInstance[], build: (t: TreeInstance, m: THREE.Matrix4) => void, colorFn?: (t: TreeInstance, c: THREE.Color) => void) {
  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    const mat = new THREE.Matrix4();
    const col = new THREE.Color();
    items.forEach((t, i) => {
      build(t, mat);
      m.setMatrixAt(i, mat);
      if (colorFn) {
        colorFn(t, col);
        m.setColorAt(i, col);
      }
    });
    /* eslint-disable react-hooks/immutability -- buffer instance Three.js diperbarui secara imperatif */
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    /* eslint-enable react-hooks/immutability */
    m.computeBoundingSphere();
  }, [mesh, items, build, colorFn]);
}

const pos = new THREE.Vector3();
const quat = new THREE.Quaternion();
const scl = new THREE.Vector3();
const yAxis = new THREE.Vector3(0, 1, 0);

/**
 * Vegetasi ter-instance: pohon kanopi, palem, dan semak.
 * Semua berbagi geometri/material — draw call minimal.
 */
/** Tajuk dari beberapa gumpalan bola yang digabung: siluet tidak beraturan, normal setengah radial agar lembut. */
function lumpyCluster(lobes: [number, number, number, number][], center: [number, number, number], seed: number, detail = 1) {
  const parts = lobes.map(([x, y, z, r], li) => {
    const ico = new THREE.IcosahedronGeometry(r, detail);
    ico.deleteAttribute("normal");
    ico.deleteAttribute("uv");
    const g = mergeVertices(ico); // verteks bersama → tonjolan tanpa retak & normal halus
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const px = p.getX(i);
      const py = p.getY(i);
      const pz = p.getZ(i);
      // tonjolan deterministik dari posisi, supaya gumpalan tidak mulus seperti bola
      const k = 1 + 0.12 * Math.sin(px * 7.1 + seed + li) * Math.cos(pz * 6.3 - py * 4.7 + li * 1.3);
      p.setXYZ(i, px * k + x, py * k + y, pz * k + z);
    }
    g.computeVertexNormals();
    return g;
  });
  const g = mergeGeometries(parts)!;
  const p = g.attributes.position as THREE.BufferAttribute;
  const n = g.attributes.normal as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  const w = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.set(p.getX(i) - center[0], p.getY(i) - center[1], p.getZ(i) - center[2]).normalize();
    w.set(n.getX(i), n.getY(i), n.getZ(i)).lerp(v, 0.55).normalize();
    n.setXYZ(i, w.x, w.y, w.z);
  }
  return g;
}

/** Pelepah palem: helai daun melengkung terkulai, dilipat V agar bervolume. Satuan: jari-jari ≈ 1. */
function palmFronds(count = 10, segments = 5) {
  const pos: number[] = [];
  const idx: number[] = [];
  for (let f = 0; f < count; f++) {
    const a = (f / count) * Math.PI * 2 + (f % 2) * 0.2;
    const tilt = 0.15 + (f % 3) * 0.08; // sebagian pelepah lebih tegak
    const len = 0.85 + ((f * 37) % 10) / 40;
    const dir = new THREE.Vector2(Math.cos(a), Math.sin(a));
    const side = new THREE.Vector2(-dir.y, dir.x);
    const base = pos.length / 3;
    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const r = t * len;
      const y = (tilt + 0.25) * Math.sin(Math.PI * t * 0.9) * len - 0.6 * t * t * len;
      const wdt = 0.2 * Math.pow(Math.sin(Math.PI * Math.min(t * 1.1, 1)), 0.7) * len;
      const fold = wdt * 0.35;
      for (const sgn of [-1, 0, 1]) {
        pos.push(dir.x * r + side.x * wdt * sgn, y + (sgn === 0 ? fold : 0), dir.y * r + side.y * wdt * sgn);
      }
    }
    for (let i = 0; i < segments; i++) {
      const r0 = base + i * 3;
      const r1 = r0 + 3;
      idx.push(r0, r1, r0 + 1, r0 + 1, r1, r1 + 1, r0 + 1, r1 + 1, r0 + 2, r0 + 2, r1 + 1, r1 + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const NEAR_M = 45;

export const ProceduralTrees = memo(function ProceduralTrees({
  items,
  animate,
  castShadow = true,
  scaleFactor = 1,
  contactShadows = false,
}: {
  items: TreeInstance[];
  animate: boolean;
  castShadow?: boolean;
  scaleFactor?: number;
  contactShadows?: boolean;
}) {
  // LOD sederhana: tajuk dekat (≤ NEAR_M dari pusat scene) detail penuh + bayangan; tajuk jauh ringan tanpa bayangan.
  const canopy = useMemo(() => items.filter((t) => t.kind === "canopy" && Math.hypot(t.x, t.z) <= NEAR_M), [items]);
  const canopyFar = useMemo(() => items.filter((t) => t.kind === "canopy" && Math.hypot(t.x, t.z) > NEAR_M), [items]);
  const palms = useMemo(() => items.filter((t) => t.kind === "palm"), [items]);
  const shrubs = useMemo(() => items.filter((t) => t.kind === "shrub"), [items]);

  const geo = useMemo(() => {
    const trunk = new THREE.CylinderGeometry(0.1, 0.2, 1, 7);
    trunk.translate(0, 0.5, 0);
    // Tajuk: 7 gumpalan dalam ruang satuan (pusat y 0.6, jari-jari ≈ 1) — skala instance tidak berubah.
    const crown = lumpyCluster(
      [
        [0, 0.75, 0, 0.62],
        [0.5, 0.5, 0.15, 0.5],
        [-0.45, 0.55, 0.3, 0.52],
        [0.1, 0.45, -0.5, 0.5],
        [0.05, 1.05, -0.05, 0.45],
      ],
      [0, 0.6, 0],
      7,
    );
    const crownFar = lumpyCluster(
      [
        [0, 0.75, 0, 0.7],
        [0.45, 0.45, 0.15, 0.55],
        [-0.4, 0.5, 0.25, 0.55],
        [0.05, 0.45, -0.45, 0.55],
      ],
      [0, 0.6, 0],
      7,
      0,
    );
    const palmTrunk = new THREE.CylinderGeometry(0.08, 0.15, 1, 7, 4);
    palmTrunk.translate(0, 0.5, 0);
    const frond = palmFronds();
    const shrub = lumpyCluster(
      [
        [0, 0.45, 0, 0.62],
        [0.45, 0.32, 0.2, 0.45],
        [-0.42, 0.3, -0.18, 0.48],
      ],
      [0, 0.4, 0],
      19,
      0, // semak kecil & banyak: gumpalan 20 segitiga sudah cukup
    );
    shrub.scale(1, 0.85, 1);
    const disc = new THREE.PlaneGeometry(2, 2);
    disc.rotateX(-Math.PI / 2);
    return { trunk, crown, crownFar, palmTrunk, frond, shrub, disc };
  }, []);

  const mats = useMemo(
    () => ({
      trunk: surfaceMaterial("#5c4a39", { pattern: "courses", spacing: 0.22, joint: 0.3, scale: 0.5, tone: 0.25, bump: 0 }, { roughness: 1 }),
      contact: contactShadowMaterial(radialShadowTexture(), 0.45),
      crown: makeWindMaterial("#ffffff", 0.05),
      frond: Object.assign(makeWindMaterial("#ffffff", 0.09), { side: THREE.DoubleSide }),
      shrub: makeWindMaterial("#ffffff", 0.02),
    }),
    [],
  );

  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const crownRef = useRef<THREE.InstancedMesh>(null);
  const trunkFarRef = useRef<THREE.InstancedMesh>(null);
  const crownFarRef = useRef<THREE.InstancedMesh>(null);
  const palmTrunkRef = useRef<THREE.InstancedMesh>(null);
  const frondRef = useRef<THREE.InstancedMesh>(null);
  const shrubRef = useRef<THREE.InstancedMesh>(null);
  const contactRef = useRef<THREE.InstancedMesh>(null);
  const grounded = useMemo(() => (contactShadows ? items : []), [items, contactShadows]);
  useInstances(contactRef, grounded, (t, m) => {
    const r = t.scale * scaleFactor * (t.kind === "shrub" ? 1.5 : t.kind === "palm" ? 1.6 : 2.3);
    m.compose(pos.set(t.x, (t.y ?? 0) + 0.02, t.z), quat.identity(), scl.set(r, 1, r));
  });

  const allTrunks = useMemo(() => canopy, [canopy]);
  useInstances(trunkRef, allTrunks, (t, m) => {
    const s = t.scale * scaleFactor;
    m.compose(pos.set(t.x, t.y ?? 0, t.z), quat.identity(), scl.set(s, s * 2.4, s));
  });
  useInstances(trunkFarRef, canopyFar, (t, m) => {
    const s = t.scale * scaleFactor;
    m.compose(pos.set(t.x, t.y ?? 0, t.z), quat.identity(), scl.set(s, s * 2.4, s));
  });
  useInstances(
    crownRef,
    canopy,
    (t, m) => {
      const s = t.scale * scaleFactor;
      quat.setFromAxisAngle(yAxis, (t.x * 13.1 + t.z * 7.7) % (Math.PI * 2));
      m.compose(pos.set(t.x, (t.y ?? 0) + s * 2.0, t.z), quat, scl.set(s * 1.7, s * 1.45, s * 1.7));
    },
    (t, c) => c.setHSL(0.235 + (t.hue ?? 0) * 0.07, 0.34, 0.2 + (t.hue ?? 0) * 0.08),
  );
  useInstances(
    crownFarRef,
    canopyFar,
    (t, m) => {
      const s = t.scale * scaleFactor;
      quat.setFromAxisAngle(yAxis, (t.x * 13.1 + t.z * 7.7) % (Math.PI * 2));
      m.compose(pos.set(t.x, (t.y ?? 0) + s * 2.0, t.z), quat, scl.set(s * 1.7, s * 1.45, s * 1.7));
    },
    (t, c) => c.setHSL(0.235 + (t.hue ?? 0) * 0.07, 0.34, 0.2 + (t.hue ?? 0) * 0.08),
  );
  useInstances(palmTrunkRef, palms, (t, m) => {
    const s = t.scale * scaleFactor;
    m.compose(pos.set(t.x, t.y ?? 0, t.z), quat.identity(), scl.set(s, s * 6, s));
  });
  useInstances(
    frondRef,
    palms,
    (t, m) => {
      const s = t.scale * scaleFactor;
      quat.setFromAxisAngle(yAxis, t.x + t.z);
      m.compose(pos.set(t.x, (t.y ?? 0) + s * 6.0, t.z), quat, scl.set(s * 2.3, s * 1.4, s * 2.3));
    },
    (t, c) => c.setHSL(0.22 + (t.hue ?? 0) * 0.05, 0.4, 0.27),
  );
  useInstances(
    shrubRef,
    shrubs,
    (t, m) => {
      const s = t.scale * scaleFactor;
      m.compose(pos.set(t.x, t.y ?? 0, t.z), quat.identity(), scl.set(s, s, s));
    },
    (t, c) => c.setHSL(0.23 + (t.hue ?? 0) * 0.08, 0.34, 0.22 + (t.hue ?? 0) * 0.07),
  );

  useFrame((state) => {
    if (!animate) return;
    const t = state.clock.elapsedTime;
    for (const m of [mats.crown, mats.frond, mats.shrub]) {
      const sh = m.userData.shader;
      if (sh) sh.uniforms.uTime.value = t;
    }
  });

  return (
    <group>
      {grounded.length > 0 && <instancedMesh ref={contactRef} args={[geo.disc, mats.contact, grounded.length]} renderOrder={1} />}
      {canopy.length > 0 && (
        <>
          <instancedMesh ref={trunkRef} args={[geo.trunk, mats.trunk, canopy.length]} castShadow={castShadow} />
          <instancedMesh ref={crownRef} args={[geo.crown, mats.crown, canopy.length]} castShadow={castShadow} receiveShadow />
        </>
      )}
      {canopyFar.length > 0 && (
        <>
          <instancedMesh ref={trunkFarRef} args={[geo.trunk, mats.trunk, canopyFar.length]} />
          <instancedMesh ref={crownFarRef} args={[geo.crownFar, mats.crown, canopyFar.length]} receiveShadow />
        </>
      )}
      {palms.length > 0 && (
        <>
          <instancedMesh ref={palmTrunkRef} args={[geo.palmTrunk, mats.trunk, palms.length]} castShadow={castShadow} />
          <instancedMesh ref={frondRef} args={[geo.frond, mats.frond, palms.length]} castShadow={castShadow} />
        </>
      )}
      {shrubs.length > 0 && <instancedMesh ref={shrubRef} args={[geo.shrub, mats.shrub, shrubs.length]} castShadow={false} receiveShadow />}
    </group>
  );
});

/* ───────── Vegetasi realistis dari GLB (scripts/blender/build_vegetation.py) ───────── */

export const VEGETATION_GLB = "/models/vegetation/vegetation.glb";

type Species = "tree_a" | "tree_b" | "palm" | "shrub";
interface Part {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  leaf: boolean;
  twig: boolean;
}

/** Goyangan angin halus di vertex shader daun (tinggi model satuan 0–1). */
function addWind(mat: THREE.MeshStandardMaterial, strength: number, time: { value: number }) {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = time;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uTime;")
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
#ifdef USE_INSTANCING
  float wPhase = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.23;
#else
  float wPhase = 0.0;
#endif
  float wH = max(position.y - 0.25, 0.0);
  transformed.x += (sin(uTime * 1.1 + wPhase) * 0.6 + sin(uTime * 2.7 + wPhase * 1.7 + position.z * 9.0) * 0.25) * ${strength.toFixed(3)} * wH;
  transformed.z += cos(uTime * 0.9 + wPhase) * ${(strength * 0.6).toFixed(3)} * wH;`,
      );
  };
  mat.customProgramCacheKey = () => `veg-wind-${strength}`;
}

function useVegetationParts(time: { value: number }) {
  const gltf = useGLTF(VEGETATION_GLB, false, true);
  return useMemo(() => {
    const parts: Record<string, Part[]> = {};
    const mats = new Map<THREE.Material, THREE.Material>();
    for (const mesh of glbMeshes(gltf.scenes)) {
      const m = /^(tree_a|tree_b|palm|shrub)_lod(\d)_(\w+)$/.exec(mesh.name);
      if (!m) continue;
      const key = `${m[1]}_${m[2]}`;
      const geometry = bakedGeometry(mesh);
      const leaf = m[3] !== "bark";
      const src = mesh.material as THREE.MeshStandardMaterial;
      let material = mats.get(src);
      if (!material) {
        const mat = src.clone();
        // impostor (LOD2) sudah membawa bayangan hasil render; diterangkan agar tidak tampak gelap dua kali
        if (m[2] === "2") (mat as THREE.MeshStandardMaterial).color.setScalar(1.55);
        if (leaf) {
          mat.transparent = false;
          mat.alphaTest = 0.5;
          mat.side = THREE.DoubleSide;
          mat.depthWrite = true;
          addWind(mat, m[1] === "palm" ? 0.05 : m[1] === "shrub" ? 0.02 : 0.03, time);
        }
        mats.set(src, mat);
        material = mat;
      }
      (parts[key] ??= []).push({ geometry, material, leaf, twig: m[3] === "twigs" });
    }
    return parts;
  }, [gltf, time]);
}

const SPECIES_HEIGHT: Record<Species, number> = { tree_a: 3.8, tree_b: 3.4, palm: 7, shrub: 1.5 };

function speciesOf(t: TreeInstance): Species {
  if (t.kind === "palm") return "palm";
  if (t.kind === "shrub") return "shrub";
  return Math.abs(Math.round(t.x * 7.3 + t.z * 3.1)) % 2 === 0 ? "tree_a" : "tree_b";
}

function InstancedPart({ part, items, scaleFactor, castShadow }: { part: Part; items: TreeInstance[]; scaleFactor: number; castShadow: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useInstances(ref, items, (t, m) => {
    const sp = speciesOf(t);
    const h = t.scale * scaleFactor * SPECIES_HEIGHT[sp];
    const w = sp === "shrub" ? h * 0.75 : h;
    quat.setFromAxisAngle(yAxis, (t.x * 13.1 + t.z * 7.7) % (Math.PI * 2));
    m.compose(pos.set(t.x, t.y ?? 0, t.z), quat, scl.set(w, h, w));
  });
  return <instancedMesh ref={ref} args={[part.geometry, part.material, items.length]} castShadow={castShadow} receiveShadow />;
}

function GlbTrees({
  items,
  animate,
  castShadow,
  scaleFactor,
  contactShadows,
  lod,
}: {
  items: TreeInstance[];
  animate: boolean;
  castShadow: boolean;
  scaleFactor: number;
  contactShadows: boolean;
  lod: { near: number; mid: number };
}) {
  const time = useMemo(() => ({ value: 0 }), []);
  const parts = useVegetationParts(time);
  const buckets = useMemo(() => {
    const b: Record<string, TreeInstance[]> = {};
    for (const t of items) {
      const d = Math.hypot(t.x, t.z);
      const level = d <= lod.near ? 0 : d <= lod.mid ? 1 : 2;
      (b[`${speciesOf(t)}_${level}`] ??= []).push(t);
    }
    return b;
  }, [items, lod.near, lod.mid]);
  const contact = useMemo(() => ({ geo: new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), mat: contactShadowMaterial(radialShadowTexture(), 0.45) }), []);
  const contactRef = useRef<THREE.InstancedMesh>(null);
  const grounded = useMemo(() => (contactShadows ? items : []), [items, contactShadows]);
  useInstances(contactRef, grounded, (t, m) => {
    const r = t.scale * scaleFactor * (t.kind === "shrub" ? 1.5 : t.kind === "palm" ? 1.6 : 2.3);
    m.compose(pos.set(t.x, (t.y ?? 0) + 0.02, t.z), quat.identity(), scl.set(r, 1, r));
  });
  useFrame((state) => {
    // eslint-disable-next-line react-hooks/immutability -- uniform shader angin diperbarui imperatif tiap frame
    if (animate) time.value = state.clock.elapsedTime;
  });
  return (
    <group>
      {grounded.length > 0 && <instancedMesh ref={contactRef} args={[contact.geo, contact.mat, grounded.length]} renderOrder={1} />}
      {Object.entries(buckets).map(([key, list]) =>
        (parts[key] ?? [])
          // ranting kecil hanya terlihat dari dekat: LOD1 tanpa ranting
          .filter((part) => !(key.endsWith("_1") && part.twig))
          .map((part, i) => (
            // Hanya LOD0 (dekat) yang memberi bayangan; LOD1/impostor menerima saja (pass bayangan = beban ganda).
            <InstancedPart key={`${key}-${i}-${list.length}`} part={part} items={list} scaleFactor={scaleFactor} castShadow={castShadow && key.endsWith("_0")} />
          )),
      )}
    </group>
  );
}

/**
 * Vegetasi: model realistis (pohon CC0 Poly Haven + palem/semak Blender, LOD 0/1/2) bila `realistic`,
 * selain itu (preset Ringan, saat memuat, atau bila GLB gagal) versi prosedural ringan.
 */
export function Trees({
  realistic = false,
  lod = { near: 28, mid: 70 },
  ...props
}: {
  items: TreeInstance[];
  animate: boolean;
  castShadow?: boolean;
  scaleFactor?: number;
  contactShadows?: boolean;
  realistic?: boolean;
  lod?: { near: number; mid: number };
}) {
  const fallback = <ProceduralTrees {...props} />;
  if (!realistic) return fallback;
  return (
    <SceneErrorBoundary fallback={() => fallback}>
      <Suspense fallback={fallback}>
        <GlbTrees
          items={props.items}
          animate={props.animate}
          castShadow={props.castShadow ?? true}
          scaleFactor={props.scaleFactor ?? 1}
          contactShadows={props.contactShadows ?? false}
          lod={lod}
        />
      </Suspense>
    </SceneErrorBoundary>
  );
}
