"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { getNoiseTexture } from "./materials";
import type { LightingConfig } from "./quality";

/**
 * Langit prosedural: gradasi zenit–horizon, awan tipis, dan pendar matahari.
 * Selalu digambar pada bidang jauh kamera; dipakai di scene dan untuk membangun environment map.
 */
export function SkyDome({ config, sunStrength = 6, below }: { config: LightingConfig; sunStrength?: number; below?: string }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          uZenith: { value: new THREE.Color(config.zenith) },
          uHorizon: { value: new THREE.Color(config.horizon) },
          uGround: { value: new THREE.Color(below ?? config.ground) },
          uSunColor: { value: new THREE.Color(config.sunColor) },
          uSunDir: { value: new THREE.Vector3(...config.sun).normalize() },
          uCloud: { value: config.cloud },
          uBrightness: { value: below ? 1 : config.skyBrightness },
          uSkyBrightness: { value: config.skyBrightness },
          uSunStrength: { value: sunStrength },
          uNoise: { value: getNoiseTexture() },
        },
        vertexShader: /* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = position;
            vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
            gl_Position = p.xyww;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uZenith;
          uniform vec3 uHorizon;
          uniform vec3 uGround;
          uniform vec3 uSunColor;
          uniform vec3 uSunDir;
          uniform float uCloud;
          uniform float uBrightness;
          uniform float uSkyBrightness;
          uniform float uSunStrength;
          uniform sampler2D uNoise;
          varying vec3 vDir;
          void main() {
            vec3 d = normalize(vDir);
            float h = d.y;
            vec3 col = mix(uHorizon, uZenith, pow(clamp(h, 0.0, 1.0), 0.6));
            float s = max(dot(d, uSunDir), 0.0);
            if (h > 0.0) {
              vec2 uv = d.xz / (h + 0.16);
              float n = texture2D(uNoise, uv * 0.11).g * 0.7 + texture2D(uNoise, uv * 0.37).r * 0.3;
              float c = smoothstep(0.5, 0.82, n) * smoothstep(0.02, 0.2, h) * uCloud;
              vec3 cloudCol = mix(uHorizon, vec3(1.0), 0.55) * (0.95 + 0.25 * s);
              col = mix(col, cloudCol, c);
            }
            col += uSunColor * (pow(s, 6.0) * 0.12 + pow(s, 90.0) * 0.3 + smoothstep(0.9993, 0.9998, s) * uSunStrength);
            col = mix(uGround * uBrightness, col * uSkyBrightness, smoothstep(-0.1, 0.02, h));
            gl_FragColor = vec4(col, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
      }),
    [config, sunStrength, below],
  );
  const geometry = useMemo(() => new THREE.SphereGeometry(10, 48, 24), []);
  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  // Digambar setelah objek opaque: depth test membuat hanya piksel langit yang terlihat yang dihitung.
  return <mesh geometry={geometry} material={material} frustumCulled={false} renderOrder={1000} />;
}
