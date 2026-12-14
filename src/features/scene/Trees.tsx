"use client";

import { useFrame } from "@react-three/fiber";
import { memo, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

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
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.92, flatShading: true }) as WindMaterial;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = { value: 0 };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uTime;")
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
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
export const Trees = memo(function Trees({ items, animate, castShadow = true, scaleFactor = 1 }: { items: TreeInstance[]; animate: boolean; castShadow?: boolean; scaleFactor?: number }) {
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
    return { trunk, crown, palmTrunk, frond, shrub };
  }, []);

  const mats = useMemo(
    () => ({
      trunk: new THREE.MeshStandardMaterial({ color: "#5a4636", roughness: 1 }),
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
    (t, c) => c.setHSL(0.28 + (t.hue ?? 0) * 0.06, 0.32, 0.27 + (t.hue ?? 0) * 0.08),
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
    (t, c) => c.setHSL(0.25 + (t.hue ?? 0) * 0.04, 0.36, 0.36),
  );
  useInstances(
    shrubRef,
    shrubs,
    (t, m) => {
      const s = t.scale * scaleFactor;
      m.compose(pos.set(t.x, t.y ?? 0, t.z), quat.identity(), scl.set(s, s, s));
    },
    (t, c) => c.setHSL(0.27 + (t.hue ?? 0) * 0.05, 0.3, 0.3 + (t.hue ?? 0) * 0.06),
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
