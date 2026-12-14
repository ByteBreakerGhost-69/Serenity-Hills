"use client";

import { useFrame } from "@react-three/fiber";
import { memo, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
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
/** Normal radial agar tajuk ternaungi halus (bukan bidang-bidang datar); bentuk geometri tetap. */
function softenNormals(g: THREE.BufferGeometry, centerY: number) {
  const p = g.attributes.position as THREE.BufferAttribute;
  const n = new Float32Array(p.count * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) v.set(p.getX(i), p.getY(i) - centerY, p.getZ(i)).normalize().toArray(n, i * 3);
  g.setAttribute("normal", new THREE.BufferAttribute(n, 3));
}

export const Trees = memo(function Trees({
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
  const canopy = useMemo(() => items.filter((t) => t.kind === "canopy"), [items]);
  const palms = useMemo(() => items.filter((t) => t.kind === "palm"), [items]);
  const shrubs = useMemo(() => items.filter((t) => t.kind === "shrub"), [items]);

  const geo = useMemo(() => {
    const trunk = new THREE.CylinderGeometry(0.12, 0.2, 1, 5);
    trunk.translate(0, 0.5, 0);
    const crown = new THREE.IcosahedronGeometry(1, 0);
    crown.translate(0, 0.6, 0);
    const palmTrunk = new THREE.CylinderGeometry(0.1, 0.16, 1, 5);
    palmTrunk.translate(0, 0.5, 0);
    // Kanopi palem: kerucut terbuka menghadap bawah dengan tepi terkulai.
    const frond = new THREE.ConeGeometry(1, 0.6, 9, 2, true);
    const fp = frond.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < fp.count; i++) {
      const y = fp.getY(i);
      const r = Math.hypot(fp.getX(i), fp.getZ(i));
      fp.setY(i, y - r * r * 0.35);
    }
    frond.computeVertexNormals();
    const shrub = new THREE.IcosahedronGeometry(1, 0);
    shrub.scale(1, 0.7, 1);
    shrub.translate(0, 0.5, 0);
    softenNormals(crown, 0.6);
    softenNormals(shrub, 0.5);
    const disc = new THREE.PlaneGeometry(2, 2);
    disc.rotateX(-Math.PI / 2);
    return { trunk, crown, palmTrunk, frond, shrub, disc };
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
