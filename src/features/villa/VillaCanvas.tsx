"use client";

import { CameraControls, CameraControlsImpl, PerformanceMonitor, useGLTF, useTexture } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentProps, type MutableRefObject } from "react";
import * as THREE from "three";
import type { MotionValue } from "motion/react";
import { VILLA_ROOMS, getRoom } from "@/content/villa";
import type { Room } from "@/content/types";
import { PostFX } from "@/features/scene/PostFX";
import { SceneLighting } from "@/features/scene/SceneLighting";
import { LIGHTING, QUALITY_SETTINGS, type LightingPreset, type ResolvedQuality } from "@/features/scene/quality";
import { TONE_MAPPING } from "@/features/scene/materials";
import { activeFloorFor, type CameraPreset, type ExplorerState, type ViewMode } from "./explorer-state";
import { VillaLandscape } from "./VillaLandscape";
import { VillaModel } from "./VillaModel";
import { SceneErrorBoundary } from "@/features/scene/SceneShell";

/** GLB villa dari Blender (scripts/blender/build_villa.py), dikompresi meshopt; decoder lokal (tanpa CDN). */
export const VILLA_GLB = "/models/villa/villa.glb";
export const VILLA_AO = "/models/villa/villa-ao.webp";
if (typeof window !== "undefined") {
  useGLTF.preload(VILLA_GLB, false, true);
  useTexture.preload(VILLA_AO);
}

function VillaFromGlb(props: ComponentProps<typeof VillaModel>) {
  const gltf = useGLTF(VILLA_GLB, false, true);
  // Clone per pemasangan: cache useGLTF dipakai bersama hero & penjelajah.
  const shell = useMemo(() => gltf.scene.clone(true), [gltf]);
  // Atlas AO hasil bake Cycles (scripts/blender/build.sh); konvensi glTF: tanpa flipY.
  const ao = useTexture(VILLA_AO, (t) => {
    t.flipY = false;
    t.colorSpace = THREE.NoColorSpace;
  });
  // Penanda untuk skrip render/compare: GLB (bukan fallback prosedural) sudah tampil.
  useEffect(() => {
    document.documentElement.dataset.villaGlb = "ready";
  }, []);
  return <VillaModel {...props} shell={shell} aoMap={ao} />;
}
import { FF_LEVEL, GF_LEVEL, roomCenter } from "./villa-geometry";

const tmpV = new THREE.Vector3();

/** Memproyeksikan posisi label ruang ke layar setiap frame tanpa setState (DOM diubah lewat ref). */
function HotspotProjector({ rooms, els }: { rooms: Room[]; els: MutableRefObject<Map<string, HTMLElement>> }) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  useFrame(() => {
    for (const r of rooms) {
      const el = els.current.get(r.id);
      if (!el) continue;
      const c = roomCenter(r);
      tmpV.set(c.x, c.y + 1.4, c.z).project(camera);
      const visible = tmpV.z < 1 && Math.abs(tmpV.x) < 1.05 && Math.abs(tmpV.y) < 1.05;
      el.style.opacity = visible ? "1" : "0";
      el.style.transform = `translate(-50%, -50%) translate(${((tmpV.x + 1) / 2) * size.width}px, ${((1 - tmpV.y) / 2) * size.height}px)`;
    }
  });
  return null;
}

export interface CameraApi {
  rotate: (dir: -1 | 1) => void;
  zoom: (dir: -1 | 1) => void;
}

export type Pose = [number, number, number, number, number, number];

const PRESETS: Record<CameraPreset, Pose> = {
  iso: [34, 26, 42, 0, 3.5, 1],
  front: [0, 6.5, 54, 0, 4.5, 0],
  side: [56, 8, 4, 0, 4.5, 0],
  rear: [-6, 10, -50, 0, 4, 0],
  top: [0, 72, 0.01, 0, 0, 0],
};

function floorPose(mode: ViewMode): Pose {
  if (mode === "GF") return [18, 30, 30, 0, GF_LEVEL, 2];
  if (mode === "FF") return [18, 34, 30, 0, FF_LEVEL, 2];
  return PRESETS.iso;
}

/** Titik kamera hero: pembuka → tampak depan → portico → balkon (koordinat dunia, meter). */
const HERO_KEYS: { at: number; pose: Pose }[] = [
  { at: 0.04, pose: [36, 9, 60, -11, 5, 0] },
  { at: 0.36, pose: [4, 6.5, 50, 0.5, 5.2, 8] },
  { at: 0.63, pose: [2, 3.6, 33, 1.2, 4.8, 12] },
  { at: 0.9, pose: [-15, 7.8, 27, -6, 5.6, 10] },
];

function heroPoseAt(p: number): Pose {
  const keys = HERO_KEYS;
  if (p <= keys[0].at) return keys[0].pose;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (p <= b.at) {
      const t = (p - a.at) / (b.at - a.at);
      const e = t * t * (3 - 2 * t);
      return a.pose.map((v, j) => v + (b.pose[j] - v) * e) as Pose;
    }
  }
  return keys[keys.length - 1].pose;
}

function CameraRig({
  state,
  reducedMotion,
  apiRef,
  mode,
  wheelActive,
  drift,
  pose: poseOverride,
  scrollProgress,
}: {
  scrollProgress?: MotionValue<number>;
  drift: boolean;
  pose?: Pose;
  state: Pick<ExplorerState, "cameraRequest" | "viewMode" | "selectedRoomId">;
  reducedMotion: boolean;
  apiRef?: MutableRefObject<CameraApi | null>;
  mode: "explorer" | "hero";
  wheelActive: boolean;
}) {
  const controls = useRef<CameraControls>(null);
  const { cameraRequest, viewMode, selectedRoomId } = state;
  const firstRun = useRef(true);
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const animate = !reducedMotion && !firstRun.current;
    firstRun.current = false;
    let pose: Pose;
    if (poseOverride) {
      pose = poseOverride;
    } else if (cameraRequest.preset === "focus") {
      const room = getRoom(selectedRoomId);
      if (!room) return;
      const p = roomCenter(room);
      pose = [p.x + 9, p.y + 15, p.z + 15, p.x, p.y + 0.5, p.z];
    } else if (cameraRequest.preset === "floor") {
      pose = floorPose(viewMode);
    } else {
      pose = mode === "hero" ? [36, 9, 60, -11, 5, 0] : PRESETS[cameraRequest.preset];
    }
    // Layar potret (mobile) butuh jarak kamera lebih jauh agar seluruh lantai terlihat.
    const k = poseOverride ? 1 : aspect < 0.8 ? 1.75 : aspect < 1.3 ? 1.3 : 1;
    const [px, py, pz, tx, ty, tz] = pose;
    void c.setLookAt(tx + (px - tx) * k, ty + (py - ty) * k, tz + (pz - tz) * k, tx, ty, tz, animate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cameraRequest.nonce, cameraRequest.preset]);

  useEffect(() => {
    if (!apiRef) return;
    apiRef.current = {
      rotate: (dir) => void controls.current?.rotate((dir * Math.PI) / 8, 0, !reducedMotion),
      zoom: (dir) => void controls.current?.dolly(dir * 8, !reducedMotion),
    };
    return () => {
      apiRef.current = null;
    };
  }, [apiRef, reducedMotion]);

  // Scroll halaman tidak dibajak: roda mouse baru men-zoom setelah kanvas diklik.
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    c.mouseButtons.wheel = wheelActive ? CameraControlsImpl.ACTION.DOLLY : CameraControlsImpl.ACTION.NONE;
  }, [wheelActive]);

  // Hero bergulir: setiap perubahan scroll meminta frame baru (frameloop "demand" saat drift dijeda).
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => scrollProgress?.on("change", () => invalidate()), [scrollProgress, invalidate]);
  const lastP = useRef(0);

  // Drift sinematik pelan untuk hero (dimatikan saat reduced motion / jeda) + kamera mengikuti scroll.
  useFrame((_, delta) => {
    if (mode !== "hero") return;
    const c = controls.current;
    if (!c) return;
    const p = reducedMotion ? 0 : (scrollProgress?.get() ?? 0);
    if (p > 0.01 || lastP.current > 0.01) {
      if (Math.abs(p - lastP.current) > 1e-4) {
        lastP.current = p;
        const [px, py, pz, tx, ty, tz] = heroPoseAt(p);
        const k = aspect < 0.8 ? 1.6 : aspect < 1.3 ? 1.25 : 1;
        void c.setLookAt(tx + (px - tx) * k, ty + (py - ty) * k, tz + (pz - tz) * k, tx, ty, tz, true);
      }
      if (p > 0.01) return;
    }
    if (reducedMotion || !drift) return;
    c.rotate(delta * 0.035, 0, false);
  });

  return (
    <CameraControls
      ref={controls}
      makeDefault
      enabled={mode === "explorer"}
      minDistance={7}
      maxDistance={130}
      minPolarAngle={0.02}
      maxPolarAngle={Math.PI * 0.47}
      smoothTime={0.6}
      draggingSmoothTime={0.12}
      truckSpeed={1}
    />
  );
}

/** Batasi titik target kamera agar villa tidak "hilang". */
export interface OrthoView {
  /** front = dari depan (+z); side = dari kiri (−x), depan villa tampil di kanan. */
  view: "front" | "side";
  /** Lebar dunia (meter) yang memenuhi lebar viewport. */
  worldWidth: number;
  /** Ketinggian (meter) yang ditempatkan di tengah vertikal viewport. */
  centerY: number;
}

/** Kamera ortografis untuk membandingkan model dengan tampak blueprint (rute /capture). */
function OrthoRig({ ortho }: { ortho: OrthoView }) {
  const { camera, size, scene, invalidate } = useThree();
  useLayoutEffect(() => {
    /* eslint-disable react-hooks/immutability -- kamera & scene R3F dimutasi imperatif */
    if (ortho.view === "front") camera.position.set(0, ortho.centerY, 80);
    else camera.position.set(-80, ortho.centerY, 0);
    camera.lookAt(0, ortho.centerY, 0);
    camera.zoom = size.width / ortho.worldWidth;
    camera.updateProjectionMatrix();
    scene.background = new THREE.Color("#e7e4dc");
    scene.fog = null;
    /* eslint-enable react-hooks/immutability */
    invalidate();
  }, [camera, size.width, scene, ortho, invalidate]);
  return null;
}

function TargetBounds() {
  const controls = useThree((s) => s.controls) as unknown as CameraControls | null;
  useEffect(() => {
    if (!controls) return;
    controls.setBoundary(new THREE.Box3(new THREE.Vector3(-30, -1, -30), new THREE.Vector3(30, 16, 30)));
  }, [controls]);
  return null;
}

function ContextLossWatcher({ onLost }: { onLost: () => void }) {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const el = gl.domElement;
    const handler = (e: Event) => {
      e.preventDefault();
      onLost();
    };
    el.addEventListener("webglcontextlost", handler);
    return () => el.removeEventListener("webglcontextlost", handler);
  }, [gl, onLost]);
  return null;
}

export interface VillaCanvasProps {
  state: Pick<ExplorerState, "viewMode" | "cutaway" | "exploded" | "hotspots" | "selectedRoomId" | "cameraRequest" | "ambient"> & {
    hoveredRoomId?: string | null;
    lighting: LightingPreset;
  };
  quality: ResolvedQuality;
  reducedMotion: boolean;
  inView: boolean;
  onSelectRoom?: (id: string) => void;
  onHoverRoom?: (id: string | null) => void;
  onReady?: () => void;
  onContextLost?: () => void;
  apiRef?: MutableRefObject<CameraApi | null>;
  mode?: "explorer" | "hero";
  className?: string;
  wheelActive?: boolean;
  /** Pose kamera tetap (dipakai rute capture render). */
  pose?: Pose;
  /** Hero: progres scroll 0–1 yang menggerakkan kamera lewat HERO_KEYS. */
  scrollProgress?: MotionValue<number>;
  preserveDrawingBuffer?: boolean;
  /** Render elevasi ortografis (hanya rute capture). */
  ortho?: OrthoView;
  /** Tampilkan lanskap (tanah, pohon, kolam). */
  landscape?: boolean;
}

export default function VillaCanvas({
  state,
  quality,
  reducedMotion,
  inView,
  onSelectRoom,
  onHoverRoom,
  onReady,
  onContextLost,
  apiRef,
  mode = "explorer",
  className,
  wheelActive = false,
  pose,
  scrollProgress,
  preserveDrawingBuffer = false,
  ortho,
  landscape = true,
}: VillaCanvasProps) {
  const settings = QUALITY_SETTINGS[quality];
  const [dpr, setDpr] = useState<number>(settings.dpr[1]);
  // Saat frame rate turun, pasca-proses dimatikan lebih dulu sebelum resolusi diturunkan.
  const [fx, setFx] = useState(true);
  const animate = state.ambient && !reducedMotion;
  const frameloop = !inView ? "never" : animate ? "always" : "demand";

  const activeFloor = mode === "explorer" ? activeFloorFor(state.viewMode, state.cutaway, state.exploded) : null;
  const hotspotRooms = activeFloor
    ? VILLA_ROOMS.filter((r) => r.floor === activeFloor && r.kind !== "water" && (state.hotspots || r.id === state.selectedRoomId))
    : [];
  const hotspotEls = useRef(new Map<string, HTMLElement>());
  const modelProps: ComponentProps<typeof VillaModel> = {
    viewMode: state.viewMode,
    cutaway: state.cutaway,
    exploded: state.exploded,
    selectedRoomId: state.selectedRoomId,
    hoveredRoomId: state.hoveredRoomId ?? null,
    onHoverRoom,
    onSelectRoom,
    windowGlow: LIGHTING[state.lighting].windowGlow,
    detail: quality !== "lite",
    reducedMotion,
    interactive: mode === "explorer",
  };

  return (
    <div className={className}>
    <Canvas
      className="!absolute inset-0"
      shadows={settings.shadows ? "percentage" : false}
      dpr={[settings.dpr[0], Math.min(dpr, settings.dpr[1])]}
      frameloop={frameloop}
      gl={{ antialias: settings.antialias, powerPreference: "high-performance", preserveDrawingBuffer, toneMapping: TONE_MAPPING }}
      orthographic={!!ortho}
      camera={ortho ? { position: [0, 0, 80], zoom: 1, near: 0.1, far: 500 } : { position: [34, 26, 42], fov: 38, near: 0.5, far: 2000 }}
      onCreated={() => onReady?.()}
      aria-label="Model 3D konseptual Private Villa"
    >
      <PerformanceMonitor
        onDecline={() => {
          if (fx && quality === "high") setFx(false);
          else setDpr((d) => Math.max(1, d - 0.5));
        }}
      />
      <ContextLossWatcher onLost={() => onContextLost?.()} />
      <SceneLighting
        preset={state.lighting}
        shadows={settings.shadows}
        shadowMapSize={settings.shadowMapSize}
        environmentResolution={quality === "lite" ? 64 : 256}
        showSky={!ortho}
        hdri={quality !== "lite"}
      />
      {ortho ? (
        <OrthoRig ortho={ortho} />
      ) : (
        <>
          <CameraRig state={state} reducedMotion={reducedMotion} apiRef={apiRef} mode={mode} wheelActive={wheelActive} drift={animate} pose={pose} scrollProgress={scrollProgress} />
          <TargetBounds />
        </>
      )}
      {quality === "lite" ? (
        <VillaModel {...modelProps} />
      ) : (
        // Geometri prosedural tampil selama GLB dimuat dan menjadi fallback bila GLB gagal.
        <SceneErrorBoundary fallback={() => <VillaModel {...modelProps} />}>
          <Suspense fallback={<VillaModel {...modelProps} />}>
            <VillaFromGlb {...modelProps} />
          </Suspense>
        </SceneErrorBoundary>
      )}
      {landscape && (
        <VillaLandscape animate={animate} density={settings.treeDensity} shadows={settings.shadows} detail={quality !== "lite"} lighting={state.lighting} />
      )}
      <HotspotProjector rooms={hotspotRooms} els={hotspotEls} />
      {quality === "high" && !ortho && fx && <PostFX />}
    </Canvas>
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {hotspotRooms.map((r) => {
        const selected = r.id === state.selectedRoomId;
        return (
          <button
            key={r.id}
            type="button"
            tabIndex={-1}
            ref={(el) => {
              if (el) hotspotEls.current.set(r.id, el);
              else hotspotEls.current.delete(r.id);
            }}
            onClick={() => onSelectRoom?.(r.id)}
            style={{ opacity: 0 }}
            className={[
              "pointer-events-auto absolute left-0 top-0 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold shadow-sm transition-[background-color,opacity] duration-150",
              selected ? "z-10 border-bronze bg-ink text-paper" : "border-ink/10 bg-paper/90 text-ink hover:bg-paper",
            ].join(" ")}
          >
            {r.name}
          </button>
        );
      })}
    </div>
    </div>
  );
}
