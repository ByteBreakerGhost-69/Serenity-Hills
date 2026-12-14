"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";

/** Shader air ringan: gelombang warna + kilau, tanpa refleksi mahal. */
export function useWaterMaterial(deep = "#1f5f6e", shallow = "#5fa9b3", scale = 0.9) {
  return useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uDeep: { value: new THREE.Color(deep) },
          uShallow: { value: new THREE.Color(shallow) },
          uGlow: { value: 0 },
          uScale: { value: scale },
        },
        vertexShader: /* glsl */ `
          varying vec3 vWorld;
          void main() {
            vec4 w = modelMatrix * vec4(position, 1.0);
            vWorld = w.xyz;
            gl_Position = projectionMatrix * viewMatrix * w;
          }`,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform vec3 uDeep;
          uniform vec3 uShallow;
          uniform float uGlow;
          uniform float uScale;
          varying vec3 vWorld;
          void main() {
            vec2 p = vWorld.xz * uScale;
            float w1 = sin(p.x * 1.7 + uTime * 0.9) * cos(p.y * 1.3 - uTime * 0.7);
            float w2 = sin((p.x + p.y) * 2.9 - uTime * 1.3);
            float caustic = smoothstep(0.55, 1.0, w1 * 0.6 + w2 * 0.4);
            vec3 col = mix(uDeep, uShallow, 0.45 + 0.25 * w1);
            col += caustic * 0.16;
            col += uGlow * vec3(0.10, 0.22, 0.25);
            gl_FragColor = vec4(col, 1.0);
            #include <colorspace_fragment>
          }`,
      }),
    [deep, shallow, scale],
  );
}

export function useAnimatedWater(material: THREE.ShaderMaterial, animate: boolean) {
  useFrame((_, delta) => {
    // eslint-disable-next-line react-hooks/immutability -- uniform shader diperbarui per frame
    if (animate) material.uniforms.uTime.value += delta;
  });
}
