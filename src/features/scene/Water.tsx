"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { getNoiseTexture } from "./materials";
import { LIGHTING, type LightingPreset } from "./quality";

/**
 * Air tanpa render pantulan tambahan: riak dari noise, pantulan langit berbobot Fresnel,
 * kilau matahari, gradasi kedalaman di tepi kolam, dan lampu kolam saat senja.
 */
export function useWaterMaterial(
  preset: LightingPreset,
  {
    deep = "#17494f",
    shallow = "#4d9690",
    scale = 1,
    edge = 0,
  }: { deep?: string; shallow?: string; scale?: number; edge?: number } = {},
) {
  const invalidate = useThree((s) => s.invalidate);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        fog: true,
        uniforms: {
          ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
          uTime: { value: 0 },
          uDeep: { value: new THREE.Color(deep) },
          uShallow: { value: new THREE.Color(shallow) },
          uZenith: { value: new THREE.Color() },
          uHorizon: { value: new THREE.Color() },
          uSunColor: { value: new THREE.Color() },
          uSunDir: { value: new THREE.Vector3(0, 1, 0) },
          uDaylight: { value: 1 },
          uGlow: { value: 0 },
          uScale: { value: scale },
          uEdge: { value: edge },
          uNoise: { value: getNoiseTexture() },
        },
        vertexShader: /* glsl */ `
          #include <fog_pars_vertex>
          varying vec3 vWorld;
          varying vec2 vUvW;
          void main() {
            vUvW = uv;
            vec4 w = modelMatrix * vec4(position, 1.0);
            vWorld = w.xyz;
            vec4 mvPosition = viewMatrix * w;
            gl_Position = projectionMatrix * mvPosition;
            #include <fog_vertex>
          }`,
        fragmentShader: /* glsl */ `
          #include <fog_pars_fragment>
          uniform float uTime;
          uniform vec3 uDeep;
          uniform vec3 uShallow;
          uniform vec3 uZenith;
          uniform vec3 uHorizon;
          uniform vec3 uSunColor;
          uniform vec3 uSunDir;
          uniform float uDaylight;
          uniform float uGlow;
          uniform float uScale;
          uniform float uEdge;
          uniform sampler2D uNoise;
          varying vec3 vWorld;
          varying vec2 vUvW;
          float ripple(vec2 p) {
            return texture2D(uNoise, p * 0.022 + uTime * vec2(0.004, 0.003)).r
                 + texture2D(uNoise, p * 0.057 - uTime * vec2(0.005, 0.002)).r * 0.4;
          }
          void main() {
            vec2 p = vWorld.xz * uScale;
            float e = 0.3;
            float h = ripple(p);
            vec3 n = normalize(vec3((h - ripple(p + vec2(e, 0.0))) * 0.45, 1.0, (h - ripple(p + vec2(0.0, e))) * 0.45));
            vec3 v = normalize(cameraPosition - vWorld);
            float f = 0.03 + 0.97 * pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 5.0);
            vec3 r = reflect(-v, n);
            vec3 sky = mix(uHorizon, uZenith, pow(clamp(abs(r.y), 0.0, 1.0), 0.6));
            vec2 inner = min(vUvW, 1.0 - vUvW);
            float rim = uEdge * (1.0 - smoothstep(0.0, 0.2, min(inner.x, inner.y)));
            vec3 body = mix(uDeep, uShallow, clamp(rim * 0.8 + (h - 0.7) * 0.3 + 0.22, 0.0, 1.0)) * uDaylight;
            vec3 col = mix(body, sky, clamp(f * 1.5 + 0.07, 0.0, 0.92));
            col += uSunColor * pow(max(dot(r, uSunDir), 0.0), 240.0) * 3.0;
            col += vec3(0.04, 0.34, 0.36) * uGlow * (0.55 + 0.45 * rim);
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
            #include <fog_fragment>
          }`,
      }),
    [deep, shallow, scale, edge],
  );

  useEffect(() => {
    const cfg = LIGHTING[preset];
    /* eslint-disable react-hooks/immutability -- uniform shader diperbarui imperatif di effect */
    const u = material.uniforms;
    u.uZenith.value.set(cfg.zenith);
    u.uHorizon.value.set(cfg.horizon);
    u.uSunColor.value.set(cfg.sunColor);
    u.uSunDir.value.set(...cfg.sun).normalize();
    u.uDaylight.value = preset === "evening" ? 0.55 : 1;
    u.uGlow.value = cfg.windowGlow > 0 ? 0.55 : 0;
    /* eslint-enable react-hooks/immutability */
    invalidate();
  }, [material, preset, invalidate]);

  useEffect(() => () => material.dispose(), [material]);
  return material;
}

export function useAnimatedWater(material: THREE.ShaderMaterial, animate: boolean) {
  useFrame((_, delta) => {
    // eslint-disable-next-line react-hooks/immutability -- uniform shader diperbarui per frame
    if (animate) material.uniforms.uTime.value += delta;
  });
}
