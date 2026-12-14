/**
 * Material permukaan prosedural — tanpa aset eksternal.
 *
 * Satu tekstur noise kecil (dibuat di kode, ter-mipmap) diproyeksikan per bidang dominan dalam satuan meter,
 * sehingga geometri box yang di-merge (UV-nya terdistorsi) tetap mendapat grain, variasi nada,
 * variasi roughness, relief halus, dan pola (genteng, nat, papan) tanpa UV.
 */
import * as THREE from "three";

/** Khronos PBR Neutral: highlight lembut tanpa menggeser warna material.
 *  Diletakkan di sini (bukan di quality.ts) agar halaman tanpa 3D tidak ikut memuat three. */
export const TONE_MAPPING = THREE.NeutralToneMapping;

export type SurfacePattern = "none" | "courses" | "grid" | "ashlar" | "planks" | "mottle";

export interface SurfaceOptions {
  /** Ukuran satu petak noise halus, dalam meter. */
  scale?: number;
  /** Kekuatan variasi terang-gelap (0–1). */
  tone?: number;
  /** Kekuatan variasi roughness. */
  rough?: number;
  /** Tinggi relief (meter) untuk bump dari noise & nat. */
  bump?: number;
  pattern?: SurfacePattern;
  /** Jarak antar garis pola (meter). */
  spacing?: number;
  /** Kegelapan garis nat. */
  joint?: number;
  /** Warna kedua untuk pola "mottle" (rumput, tanah). */
  secondary?: string;
  /** Gradasi oklusi di kaki dinding: ketinggian dasar (y lokal) dan kekuatan. */
  aoBase?: number;
  aoStrength?: number;
}

/* ───────── Tekstur noise bersama ───────── */

let noiseTexture: THREE.DataTexture | null = null;

function valueNoise(size: number, freqX: number, freqY: number, seed: number) {
  const lattice = new Float32Array(freqX * freqY);
  let s = seed >>> 0;
  for (let i = 0; i < lattice.length; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    lattice[i] = s / 4294967296;
  }
  const at = (x: number, y: number) => lattice[(((y % freqY) + freqY) % freqY) * freqX + (((x % freqX) + freqX) % freqX)];
  const smooth = (t: number) => t * t * (3 - 2 * t);
  return (px: number, py: number) => {
    const x = (px / size) * freqX;
    const y = (py / size) * freqY;
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const tx = smooth(x - x0);
    const ty = smooth(y - y0);
    const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * tx;
    const b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * tx;
    return a + (b - a) * ty;
  };
}

/** R: grain halus · G: variasi lebar · B: serat memanjang · A: bintik. Semua tileable. */
export function getNoiseTexture(): THREE.DataTexture {
  if (noiseTexture) return noiseTexture;
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  const fbm = (fx: number, fy: number, seed: number) => {
    const o = [valueNoise(size, fx, fy, seed), valueNoise(size, fx * 2, fy * 2, seed + 1), valueNoise(size, fx * 4, fy * 4, seed + 2)];
    return (x: number, y: number) => o[0](x, y) * 0.57 + o[1](x, y) * 0.29 + o[2](x, y) * 0.14;
  };
  const fine = fbm(32, 32, 11);
  const broad = fbm(4, 4, 23);
  const streak = fbm(48, 3, 37);
  const speck = valueNoise(size, 96, 96, 41);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      // kontras diperlebar di sekitar 0.5
      data[i] = clamp(((fine(x, y) - 0.5) * 1.8 + 0.5) * 255);
      data[i + 1] = clamp(((broad(x, y) - 0.5) * 1.8 + 0.5) * 255);
      data[i + 2] = clamp(((streak(x, y) - 0.5) * 1.8 + 0.5) * 255);
      data[i + 3] = clamp(speck(x, y) * 255);
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  noiseTexture = tex;
  return tex;
}

/* ───────── Injeksi shader ───────── */

const PATTERN_ID: Record<SurfacePattern, number> = { none: 0, courses: 1, grid: 2, ashlar: 3, planks: 4, mottle: 5 };

const VERTEX_HEAD = /* glsl */ `
varying vec3 vSurfP;
varying vec3 vSurfN;
`;

const VERTEX_BODY = /* glsl */ `
#ifdef USE_INSTANCING
  vec4 surfWorld = modelMatrix * instanceMatrix * vec4(transformed, 1.0);
  vSurfN = mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal;
#else
  vec4 surfWorld = modelMatrix * vec4(transformed, 1.0);
  vSurfN = mat3(modelMatrix) * objectNormal;
#endif
// Dikurangi translasi model agar pola tidak "berenang" saat grup lantai dianimasikan.
vSurfP = surfWorld.xyz - modelMatrix[3].xyz;
`;

const FRAGMENT_HEAD = /* glsl */ `
uniform sampler2D uSurfMap;
uniform vec4 uSurfA; // scale, tone, rough, bump
uniform vec4 uSurfB; // spacing, joint, aoBase, aoStrength
uniform vec3 uSurfColor2;
varying vec3 vSurfP;
varying vec3 vSurfN;

// Proyeksi pada bidang dominan (1 sampel): geometri berbasis box tidak butuh triplanar penuh.
vec4 surfTri(float s, vec3 w) {
  vec2 uv = w.y >= max(w.x, w.z) ? vSurfP.xz : (w.x >= w.z ? vSurfP.zy : vSurfP.xy);
  return texture2D(uSurfMap, uv / s);
}
float surfLine(float coord, float spacing, float width) {
  float d = abs(fract(coord / spacing + 0.5) - 0.5) * spacing;
  float aa = max(fwidth(coord), 1e-4);
  // memudar saat garis lebih kecil dari piksel agar tidak bergerigi
  return (1.0 - smoothstep(width - aa, width + aa, d)) * (1.0 - smoothstep(spacing * 0.12, spacing * 0.45, aa));
}
`;

const FRAGMENT_COLOR = /* glsl */ `
vec3 surfAN = abs(normalize(vSurfN));
vec3 surfW = pow(surfAN, vec3(4.0));
surfW /= surfW.x + surfW.y + surfW.z;
vec4 surfFine = surfTri(uSurfA.x, surfW);
vec4 surfBroad = surfTri(uSurfA.x * 7.3, surfW);
float surfJoint = 0.0;
float surfShade = 0.0;
#if SURF_PATTERN == 1
  // lapisan genteng: garis pada ketinggian tetap mengikuti kemiringan atap
  surfJoint = surfLine(vSurfP.y, uSurfB.x, uSurfB.x * 0.1);
  surfShade = (fract(vSurfP.y / uSurfB.x) - 0.5) * 0.12 * (1.0 - smoothstep(uSurfB.x * 0.2, uSurfB.x * 0.6, fwidth(vSurfP.y)));
#elif SURF_PATTERN == 2
  // nat ubin pada bidang horizontal
  surfJoint = max(surfLine(vSurfP.x, uSurfB.x, 0.008), surfLine(vSurfP.z, uSurfB.x, 0.008)) * step(0.5, surfW.y);
#elif SURF_PATTERN == 3
  // susunan batu: lapisan horizontal + sambungan vertikal berselang
  float surfRow = floor(vSurfP.y / uSurfB.x);
  float surfAlong = (surfW.x > surfW.z ? vSurfP.z : vSurfP.x) + surfRow * 0.37;
  surfJoint = max(surfLine(vSurfP.y, uSurfB.x, 0.008), surfLine(surfAlong, uSurfB.x * 2.3, 0.008)) * (1.0 - step(0.5, surfW.y));
  surfShade = (texture2D(uSurfMap, vec2(floor(surfAlong / (uSurfB.x * 2.3)) * 0.137, surfRow * 0.291)).g - 0.5) * 0.14;
#elif SURF_PATTERN == 4
  // papan kayu: celah antar papan + serat
  float surfAcross = surfW.y > 0.5 ? vSurfP.x : (surfW.x > surfW.z ? vSurfP.z : vSurfP.x);
  float surfLong = surfW.y > 0.5 ? vSurfP.z : vSurfP.y;
  float surfPlank = floor(surfAcross / uSurfB.x);
  surfJoint = surfLine(surfAcross, uSurfB.x, 0.005);
  float surfGrain = texture2D(uSurfMap, vec2(surfAcross * 0.9, surfLong * 0.12 + surfPlank * 0.31)).b;
  surfShade = (surfGrain - 0.5) * 0.3 + (texture2D(uSurfMap, vec2(surfPlank * 0.173, 0.5)).g - 0.5) * 0.16;
#endif
float surfTone = (surfFine.r - 0.5) * 0.6 + (surfBroad.g - 0.5) * 1.0;
#if SURF_PATTERN == 5
  float surfMix = smoothstep(0.38, 0.68, surfBroad.g * 0.7 + surfTri(uSurfA.x * 23.0, surfW).g * 0.3);
  diffuseColor.rgb = mix(diffuseColor.rgb, uSurfColor2, surfMix);
  surfTone = (surfFine.r - 0.5) * 0.9 + (surfFine.a - 0.5) * 0.5;
#endif
diffuseColor.rgb *= 1.0 + surfTone * uSurfA.y + surfShade;
diffuseColor.rgb *= 1.0 - surfJoint * uSurfB.y;
if (uSurfB.w > 0.0) {
  float surfAo = smoothstep(0.0, 1.1, vSurfP.y - uSurfB.z);
  diffuseColor.rgb *= mix(1.0 - uSurfB.w * (1.0 - surfW.y), 1.0, surfAo);
}
`;

const FRAGMENT_ROUGHNESS = /* glsl */ `
roughnessFactor = clamp(roughnessFactor + (surfBroad.g - 0.5) * uSurfA.z + surfJoint * 0.1, 0.04, 1.0);
`;

const FRAGMENT_BUMP = /* glsl */ `
#ifdef SURF_BUMP
{
  float surfH = (surfFine.r - 0.5) * uSurfA.w - surfJoint * uSurfA.w * 2.0;
  vec3 sx = dFdx(-vViewPosition);
  vec3 sy = dFdy(-vViewPosition);
  vec3 r1 = cross(sy, normal);
  vec3 r2 = cross(normal, sx);
  float det = dot(sx, r1) * faceDirection;
  vec3 grad = sign(det) * (dFdx(surfH) * r1 + dFdy(surfH) * r2);
  normal = normalize(abs(det) * normal - grad);
}
#endif
`;

/**
 * Menambahkan detail permukaan ke MeshStandardMaterial / MeshPhysicalMaterial.
 * `bump: 0` mematikan relief (preset kualitas ringan).
 */
export function applySurface<T extends THREE.MeshStandardMaterial>(material: T, options: SurfaceOptions = {}): T {
  const o = { scale: 1.6, tone: 0.12, rough: 0.18, bump: 0.006, pattern: "none" as SurfacePattern, spacing: 0.6, joint: 0.22, aoBase: 0, aoStrength: 0, ...options };
  const uniforms = {
    uSurfMap: { value: getNoiseTexture() },
    uSurfA: { value: new THREE.Vector4(o.scale, o.tone, o.rough, o.bump) },
    uSurfB: { value: new THREE.Vector4(o.spacing, o.joint, o.aoBase, o.aoStrength) },
    uSurfColor2: { value: new THREE.Color(o.secondary ?? "#000000") },
  };
  const pattern = PATTERN_ID[o.pattern];
  const bump = o.bump > 0;
  material.defines = { ...material.defines, SURF_PATTERN: pattern, ...(bump ? { SURF_BUMP: "" } : {}) };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>\n${VERTEX_HEAD}`)
      .replace("#include <project_vertex>", `#include <project_vertex>\n${VERTEX_BODY}`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${FRAGMENT_HEAD}`)
      .replace("#include <color_fragment>", `#include <color_fragment>\n${FRAGMENT_COLOR}`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>\n${FRAGMENT_ROUGHNESS}`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n${FRAGMENT_BUMP}`);
  };
  // Program dibedakan lewat defines; semua permukaan berbagi sumber shader yang sama.
  material.customProgramCacheKey = () => `surface-${pattern}-${bump ? 1 : 0}`;
  return material;
}

export function surfaceMaterial(
  color: string,
  surface: SurfaceOptions = {},
  params: THREE.MeshStandardMaterialParameters = {},
): THREE.MeshStandardMaterial {
  return applySurface(new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...params }), surface);
}

/* ───────── Kaca ───────── */

export interface GlassMaterial extends THREE.MeshStandardMaterial {
  userData: { glow: { value: number } };
}

/**
 * Kaca arsitektur tanpa refraksi: opasitas naik pada sudut landai (Fresnel) sehingga pantulan
 * langit terlihat, dan cahaya interior bervariasi per jendela (bukan satu warna rata).
 */
export function glassMaterial(tint = "#6f8a92", opacity = 0.46): GlassMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: tint,
    roughness: 0.04,
    metalness: 0.8,
    transparent: true,
    opacity,
    depthWrite: false,
    envMapIntensity: 1.6,
  }) as unknown as GlassMaterial;
  const glow = { value: 0 };
  mat.userData.glow = glow;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uGlow = glow;
    shader.uniforms.uSurfMap = { value: getNoiseTexture() };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vGlassP;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvGlassP = (modelMatrix * vec4(transformed, 1.0)).xyz - modelMatrix[3].xyz;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float uGlow;\nuniform sampler2D uSurfMap;\nvarying vec3 vGlassP;")
      .replace(
        "#include <opaque_fragment>",
        `float glassF = pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 3.0);
diffuseColor.a = mix(diffuseColor.a, 0.92, glassF);
if (uGlow > 0.0) {
  vec2 cell = vec2(floor((vGlassP.x + vGlassP.z) / 2.2), floor(vGlassP.y / 3.0));
  float lit = smoothstep(0.3, 0.75, texture2D(uSurfMap, cell * vec2(0.173, 0.291) + 0.07).g);
  float pool = 0.7 + 0.3 * texture2D(uSurfMap, vGlassP.xy * 0.11).g;
  vec3 warm = vec3(1.0, 0.58, 0.26);
  outgoingLight += warm * uGlow * lit * pool;
  diffuseColor.a = mix(diffuseColor.a, 0.9, lit * min(uGlow, 1.0) * 0.6);
}
#include <opaque_fragment>`,
      );
  };
  mat.customProgramCacheKey = () => "serenity-glass";
  return mat;
}

/* ───────── Bayangan kontak (oklusi tanah) ───────── */

/** Tekstur alpha lembut berbentuk tapak bangunan; dipanggang sekali di canvas. */
export function footprintShadowTexture(
  rects: { x: number; z: number; w: number; d: number }[],
  area: { width: number; depth: number },
  blurM = 1.4,
  res = 512,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = res;
  canvas.height = res;
  const ctx = canvas.getContext("2d")!;
  const sx = res / area.width;
  const sz = res / area.depth;
  // Teknik shadow-offset: bentuk digambar di luar kanvas, hanya bayangan blur-nya yang masuk.
  ctx.shadowColor = "#ffffff";
  ctx.shadowBlur = blurM * sx;
  ctx.shadowOffsetX = res * 2;
  ctx.fillStyle = "#ffffff";
  for (const r of rects) ctx.fillRect((r.x + area.width / 2) * sx - res * 2, (r.z + area.depth / 2) * sz, r.w * sx, r.d * sz);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  return tex;
}

/** Disk gradien radial untuk oklusi di bawah pohon/semak. */
export function radialShadowTexture(size = 64): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const d = Math.hypot(x - size / 2 + 0.5, y - size / 2 + 0.5) / (size / 2);
      const v = Math.round(255 * Math.max(0, 1 - d) ** 1.6);
      data.set([v, v, v, 255], (y * size + x) * 4);
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function contactShadowMaterial(alpha: THREE.Texture, opacity: number): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    color: "#141a10",
    alphaMap: alpha,
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
}
