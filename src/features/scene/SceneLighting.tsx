"use client";

import { Environment, Lightformer, Sky } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { LIGHTING, type LightingPreset } from "./quality";

/** Rig cahaya bersama untuk scene villa & kawasan. Preset bersifat artistik, bukan simulasi cuaca. */
export function SceneLighting({
  preset,
  shadows,
  shadowMapSize,
  shadowExtent = 42,
  sunDistanceScale = 1,
  fogRange = [90, 320],
}: {
  preset: LightingPreset;
  shadows: boolean;
  shadowMapSize: number;
  shadowExtent?: number;
  sunDistanceScale?: number;
  fogRange?: [number, number];
}) {
  const cfg = LIGHTING[preset];
  const { gl, scene, invalidate } = useThree();
  const sunPos = useMemo(() => cfg.sun.map((v) => v * sunDistanceScale) as [number, number, number], [cfg, sunDistanceScale]);

  useEffect(() => {
    /* eslint-disable react-hooks/immutability -- renderer & scene R3F dimutasi secara imperatif di effect */
    gl.toneMappingExposure = cfg.exposure;
    scene.fog = new THREE.Fog(cfg.fog, fogRange[0], fogRange[1]);
    scene.background = new THREE.Color(cfg.background);
    /* eslint-enable react-hooks/immutability */
    invalidate();
  }, [gl, scene, cfg, fogRange, invalidate]);

  return (
    <>
      <Sky
        distance={4500}
        sunPosition={cfg.sun}
        turbidity={cfg.skyTurbidity}
        rayleigh={cfg.skyRayleigh}
        mieCoefficient={0.006}
        mieDirectionalG={0.85}
      />
      <hemisphereLight args={[cfg.hemiSky, cfg.hemiGround, cfg.hemiIntensity]} />
      <directionalLight
        position={sunPos}
        color={cfg.sunColor}
        intensity={cfg.sunIntensity}
        castShadow={shadows}
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
        shadow-camera-left={-shadowExtent}
        shadow-camera-right={shadowExtent}
        shadow-camera-top={shadowExtent}
        shadow-camera-bottom={-shadowExtent}
        shadow-camera-near={1}
        shadow-camera-far={shadowExtent * 6 * sunDistanceScale}
      />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={preset === "evening" ? 0.6 : 1.4} color={cfg.hemiSky} scale={[40, 12, 1]} position={[0, 18, -30]} />
        <Lightformer form="rect" intensity={0.6} color={cfg.sunColor} scale={[20, 8, 1]} position={[30, 10, 20]} rotation-y={-Math.PI / 3} />
        <Lightformer form="rect" intensity={0.35} color={cfg.hemiGround} scale={[60, 60, 1]} position={[0, -8, 0]} rotation-x={Math.PI / 2} />
      </Environment>
    </>
  );
}
