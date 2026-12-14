import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** Box di koordinat dunia (min corner + ukuran) siap di-merge. */
export function boxAt(x: number, y: number, z: number, w: number, h: number, d: number): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(Math.max(w, 0.001), Math.max(h, 0.001), Math.max(d, 0.001));
  g.translate(x + w / 2, y + h / 2, z + d / 2);
  return g;
}

export function merge(geoms: THREE.BufferGeometry[]): THREE.BufferGeometry {
  if (geoms.length === 0) return new THREE.BufferGeometry();
  const nonIndexed = geoms.map((g) => (g.index ? g.toNonIndexed() : g));
  const merged = mergeGeometries(nonIndexed, false) ?? new THREE.BufferGeometry();
  geoms.forEach((g) => g.dispose());
  return merged;
}

/**
 * Atap perisai (hip roof) di atas persegi panjang [x0,x1]×[z0,z1] pada ketinggian y0.
 * Bubungan sejajar sisi terpanjang; kemiringan sama di keempat sisi.
 */
export function hipRoof(x0: number, z0: number, x1: number, z1: number, y0: number, rise: number): THREE.BufferGeometry {
  const w = x1 - x0;
  const d = z1 - z0;
  const pos: number[] = [];
  const tri = (a: number[], b: number[], c: number[]) => pos.push(...a, ...b, ...c);
  const y1 = y0 + rise;
  if (w >= d) {
    const r = d / 2;
    const zm = z0 + r;
    const ra = [x0 + r, y1, zm];
    const rb = [x1 - r, y1, zm];
    const A = [x0, y0, z0], B = [x1, y0, z0], C = [x1, y0, z1], D = [x0, y0, z1];
    // depan (z1)
    tri(D, C, rb); tri(D, rb, ra);
    // belakang (z0)
    tri(B, A, ra); tri(B, ra, rb);
    // kiri / kanan
    tri(A, D, ra);
    tri(C, B, rb);
  } else {
    const r = w / 2;
    const xm = x0 + r;
    const ra = [xm, y1, z0 + r];
    const rb = [xm, y1, z1 - r];
    const A = [x0, y0, z0], B = [x1, y0, z0], C = [x1, y0, z1], D = [x0, y0, z1];
    tri(A, D, rb); tri(A, rb, ra); // kiri
    tri(C, B, ra); tri(C, ra, rb); // kanan
    tri(B, A, ra); // belakang
    tri(D, C, rb); // depan
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** PRNG deterministik agar penempatan pohon/bangunan stabil antar render. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
