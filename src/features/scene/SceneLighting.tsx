"use client";

import { Environment } from "@react-three/drei";
import { useLoader, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo } from "react";
import * as THREE from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { LIGHTING, type LightingConfig, type LightingPreset } from "./quality";
import { onPbrReady } from "./materials";
import { SkyDome } from "./SkyDome";

/** HDRI CC0 Poly Haven "Qwantani Afternoon (Pure Sky)", 1K (lihat docs/10 & asset-manifest). */
const HDRI_FILE = "/hdri/qwantani_afternoon_puresky_1k.hdr";
const HDRI_GAIN: Record<LightingPreset, number> = { morning: 1.3, afternoon: 1.45, evening: 1 }
const GROUND_GLOW = 3.2;;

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
  hdri = false,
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
  /** Pantulan & cahaya lingkungan dari HDRI CC0 (pagi/siang); senja tetap memakai langit prosedural. */
  hdri?: boolean;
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

  // Tekstur PBR dimuat async; canvas "demand" perlu satu frame baru saat tekstur siap.
  useEffect(() => onPbrReady(() => invalidate()), [invalidate]);

  // Cahaya ambien & pantulan dari langit prosedural yang sama; dipanggang sekali per preset.
  const baked = (
    <Environment key={preset} resolution={environmentResolution} frames={1} environmentIntensity={cfg.environmentIntensity}>
      <SkyDome config={cfg} sunStrength={2} />
    </Environment>
  );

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
      {hdri && preset !== "evening" ? (
        <Suspense fallback={baked}>
          <HdriEnvironment cfg={cfg} preset={preset} resolution={environmentResolution} />
        </Suspense>
      ) : (
        baked
      )}
    </>
  );
}

/**
 * Langit atas dari HDRI; belahan bawah diganti warna tanah preset. HDRI "pure sky" berwarna biru di bawah
 * cakrawala, yang membuat plafon teritis tampak biru — tanah di sekitar villa memantulkan warna hangat.
 */
function HdriEnvironment({ cfg, preset, resolution }: { cfg: LightingConfig; preset: LightingPreset; resolution: number }) {
  const hdr = useLoader(HDRLoader, HDRI_FILE);
  // Tanah yang tersinari matahari jauh lebih terang dari albedonya; dikali agar pantulan bawah seimbang.
  const groundGlow = useMemo(() => new THREE.Color(cfg.ground).multiplyScalar(GROUND_GLOW), [cfg.ground]);
  return (
    <Environment key={`hdri-${preset}`} resolution={resolution} frames={1} environmentIntensity={cfg.environmentIntensity * HDRI_GAIN[preset]}>
      <mesh scale={500}>
        <sphereGeometry args={[1, 64, 32]} />
        <meshBasicMaterial map={hdr} side={THREE.BackSide} toneMapped={false} />
      </mesh>
      <mesh scale={480}>
        <sphereGeometry args={[1, 48, 12, 0, Math.PI * 2, Math.PI / 2 + 0.02, Math.PI / 2]} />
        <meshBasicMaterial color={groundGlow} side={THREE.BackSide} toneMapped={false} />
      </mesh>
    </Environment>
  );
}
