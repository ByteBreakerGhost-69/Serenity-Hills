"use client";

import { Environment } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { LIGHTING, type LightingPreset } from "./quality";
import { SkyDome } from "./SkyDome";

/** Rig cahaya bersama untuk scene villa & kawasan. Preset bersifat artistik, bukan simulasi cuaca. */
export function SceneLighting({
  preset,
  shadows,
  shadowMapSize,
  shadowExtent = 42,
  sunDistanceScale = 1,
  fogRange = [110, 420],
  environmentResolution = 256,
  showSky = true,
}: {
  preset: LightingPreset;
  shadows: boolean;
  shadowMapSize: number;
  shadowExtent?: number;
  sunDistanceScale?: number;
  fogRange?: [number, number];
  environmentResolution?: number;
  /** false untuk render elevasi ortografis (latar polos). */
  showSky?: boolean;
}) {
  const cfg = LIGHTING[preset];
  const { gl, scene, invalidate } = useThree();
  const sunPos = useMemo(() => cfg.sun.map((v) => v * sunDistanceScale) as [number, number, number], [cfg, sunDistanceScale]);
  const [fogNear, fogFar] = fogRange;

  useEffect(() => {
    /* eslint-disable react-hooks/immutability -- renderer & scene R3F dimutasi secara imperatif di effect */
    gl.toneMappingExposure = cfg.exposure;
    scene.fog = new THREE.Fog(cfg.fog, fogNear, fogFar);
    scene.environmentIntensity = cfg.environmentIntensity;
    /* eslint-enable react-hooks/immutability */
    invalidate();
  }, [gl, scene, cfg, fogNear, fogFar, invalidate]);

  return (
    <>
      {showSky && <SkyDome config={cfg} below={cfg.fog} />}
      <hemisphereLight args={[cfg.hemiSky, cfg.hemiGround, cfg.hemiIntensity]} />
      <directionalLight
        position={sunPos}
        color={cfg.sunColor}
        intensity={cfg.sunIntensity}
        castShadow={shadows}
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-bias={-0.0003}
        shadow-normalBias={0.05}
        shadow-radius={3.5}
        shadow-intensity={cfg.shadowStrength}
        shadow-camera-left={-shadowExtent}
        shadow-camera-right={shadowExtent}
        shadow-camera-top={shadowExtent}
        shadow-camera-bottom={-shadowExtent}
        shadow-camera-near={1}
        shadow-camera-far={shadowExtent * 6 * sunDistanceScale}
      />
      {/* Cahaya ambien & pantulan berasal dari langit yang sama; dipanggang sekali per preset. */}
      <Environment key={preset} resolution={environmentResolution} frames={1}>
        <SkyDome config={cfg} sunStrength={2} />
      </Environment>
    </>
  );
}
