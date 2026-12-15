import * as THREE from "three";

/** Atribut terkuantisasi (meshopt) → Float32 supaya transform node bisa dipanggang ke geometri. */
export function toFloat(attr: THREE.BufferAttribute | THREE.InterleavedBufferAttribute) {
  const out = new Float32Array(attr.count * attr.itemSize);
  for (let i = 0; i < attr.count; i++) for (let k = 0; k < attr.itemSize; k++) out[i * attr.itemSize + k] = attr.getComponent(i, k);
  return new THREE.BufferAttribute(out, attr.itemSize);
}

/** Salinan geometri mesh GLB dalam ruang dunia (transform node & kuantisasi dipanggang), siap untuk instancing. */
export function bakedGeometry(mesh: THREE.Mesh) {
  const geometry = mesh.geometry.clone();
  for (const name of ["position", "normal", "uv"]) {
    const a = geometry.getAttribute(name);
    if (a && !(a.array instanceof Float32Array && !(a as THREE.BufferAttribute).normalized)) geometry.setAttribute(name, toFloat(a));
  }
  geometry.applyMatrix4(mesh.matrixWorld);
  return geometry;
}

/** Semua mesh dari semua scene GLB (GLB hasil merge bisa berisi beberapa scene). */
export function glbMeshes(scenes: THREE.Object3D[]) {
  const out: THREE.Mesh[] = [];
  for (const root of scenes) {
    root.updateMatrixWorld(true);
    root.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) out.push(o as THREE.Mesh);
    });
  }
  return out;
}
