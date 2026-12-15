"use client";

import { CameraControls, CameraControlsImpl, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { DISTRICTS, DISTRICT_CATEGORY_META, SITE_BOUNDARY, getDistrict } from "@/content/estate";
import type { District } from "@/content/types";
import { SceneLighting } from "@/features/scene/SceneLighting";
import { QUALITY_SETTINGS, type LightingPreset, type ResolvedQuality } from "@/features/scene/quality";
import { TONE_MAPPING } from "@/features/scene/materials";
import { Trees } from "@/features/scene/Trees";
import { EstateBuildings } from "./EstateBuildings";
import { surfaceMaterial } from "@/features/scene/materials";
import { useAnimatedWater, useWaterMaterial } from "@/features/scene/Water";
import type { MasterplanLayers } from "./MasterplanSvg";
import {
  buildEstateInstances,
  districtFocusPose,
  plateGeometry,
  roadGeometry,
  shapeFromPolygon,
  toWorld,
  waterShapes,
  type BuildingInstance,
} from "./estate-geometry";

const OVERVIEW: [number, number, number, number, number, number] = [60, 560, 640, 0, 0, 40];

function DistrictPlate({
  district,
  selected,
  hovered,
  dimmed,
  onSelect,
  onHover,
}: {
  district: District;
  selected: boolean;
  hovered: boolean;
  dimmed: boolean;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
}) {
  const geo = useMemo(() => plateGeometry(shapeFromPolygon(district.polygon), 1.2), [district]);
  const material = useMemo(
    () => surfaceMaterial("#888888", { scale: 6, tone: 0.1, bump: 0 }, { roughness: 1 }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);
  const meta = DISTRICT_CATEGORY_META[district.category];
  const color = useMemo(() => {
    // Warna legenda diredam ke arah tanah agar tidak tampak seperti pelat plastik.
    const c = new THREE.Color(meta.fill).lerp(new THREE.Color("#7f8763"), district.category === "green" ? 0.55 : 0.32);
    if (selected) c.lerp(new THREE.Color("#ffffff"), 0.15);
    else if (hovered) c.lerp(new THREE.Color("#ffffff"), 0.25);
    else if (dimmed) c.lerp(new THREE.Color("#8d9384"), 0.35);
    return c;
  }, [meta, selected, hovered, dimmed, district.category]);
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    material.color.copy(color);
    invalidate();
  }, [material, color, invalidate]);
  const edges = useMemo(() => new THREE.EdgesGeometry(geo, 30), [geo]);
  return (
    <group position-y={selected ? 0.3 : 0}>
      <mesh
        geometry={geo}
        material={material}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 6) return;
          onSelect(district.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(district.id);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          onHover(null);
          document.body.style.cursor = "";
        }}
      >
      </mesh>
      {selected && (
        <lineSegments geometry={edges}>
          <lineBasicMaterial color="#101b2b" />
        </lineSegments>
      )}
    </group>
  );
}

const Buildings = memo(function Buildings({ items, selectedDistrict, shadows }: { items: BuildingInstance[]; selectedDistrict: string | null; shadows: boolean }) {
  const bodyRef = useRef<THREE.InstancedMesh>(null);
  const roofRef = useRef<THREE.InstancedMesh>(null);
  const mats = useMemo(
    () => ({
      body: surfaceMaterial("#ffffff", { scale: 3, tone: 0.1, bump: 0 }, { roughness: 0.82 }),
      roof: surfaceMaterial("#4d4a46", { pattern: "courses", spacing: 1.4, joint: 0.3, scale: 3, tone: 0.22, bump: 0 }, { roughness: 0.66, flatShading: true }),
      dome: surfaceMaterial("#cdc3a0", { scale: 3, tone: 0.12, bump: 0 }, { roughness: 0.45, metalness: 0.25 }),
    }),
    [],
  );
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);
  const roofed = useMemo(() => items.filter((b) => b.roof), [items]);
  const domes = useMemo(() => items.filter((b) => b.dome), [items]);
  const geo = useMemo(() => {
    const body = new THREE.BoxGeometry(1, 1, 1);
    body.translate(0, 0.5, 0);
    const roof = new THREE.ConeGeometry(0.72, 1, 4, 1);
    roof.rotateY(Math.PI / 4);
    roof.translate(0, 0.5, 0);
    return { body, roof };
  }, []);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const c = new THREE.Color();
    const up = new THREE.Vector3(0, 1, 0);
    const body = bodyRef.current;
    const roof = roofRef.current;
    if (!body) return;
    items.forEach((b, i) => {
      const lift = b.districtId === selectedDistrict ? 0.3 : 0;
      q.setFromAxisAngle(up, b.rot);
      m.compose(new THREE.Vector3(b.x, 1.2 + lift, b.z), q, new THREE.Vector3(b.w, b.h, b.d));
      body.setMatrixAt(i, m);
      c.set(b.color);
      if (selectedDistrict && b.districtId !== selectedDistrict) c.lerp(new THREE.Color("#b9b6ad"), 0.3);
      body.setColorAt(i, c);
    });
    body.instanceMatrix.needsUpdate = true;
    if (body.instanceColor) body.instanceColor.needsUpdate = true;
    body.computeBoundingSphere();
    if (roof) {
      roofed.forEach((b, i) => {
        const lift = b.districtId === selectedDistrict ? 0.3 : 0;
        q.setFromAxisAngle(up, b.rot);
        m.compose(new THREE.Vector3(b.x, 1.2 + lift + b.h, b.z), q, new THREE.Vector3(b.w * 1.25, b.h * 0.45, b.d * 1.25));
        roof.setMatrixAt(i, m);
      });
      roof.instanceMatrix.needsUpdate = true;
      roof.computeBoundingSphere();
    }
  }, [items, roofed, selectedDistrict]);

  return (
    <group>
      <instancedMesh ref={bodyRef} args={[geo.body, mats.body, items.length]} castShadow={shadows} receiveShadow />
      <instancedMesh ref={roofRef} args={[geo.roof, mats.roof, roofed.length]} castShadow={shadows} />
      {domes.map((d) => (
        <mesh key={`${d.x}-${d.z}`} position={[d.x, 1.2 + d.h, d.z]} castShadow={shadows} material={mats.dome}>
          <sphereGeometry args={[8, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
      ))}
    </group>
  );
});

function EstateGround({ animate, lighting }: { animate: boolean; lighting: LightingPreset }) {
  const site = useMemo(() => plateGeometry(shapeFromPolygon(SITE_BOUNDARY), 0.8), []);
  const water = useMemo(() => plateGeometry(waterShapes(), 1.5), []);
  const roadsP = useMemo(() => roadGeometry("primary"), []);
  const roadsS = useMemo(() => roadGeometry("secondary"), []);
  const waterMat = useWaterMaterial(lighting, { scale: 0.14, shallow: "#3c7f7e" });
  useAnimatedWater(waterMat, animate);
  const mats = useMemo(
    () => ({
      context: surfaceMaterial("#687248", { pattern: "mottle", secondary: "#727a4e", scale: 24, tone: 0.11, bump: 0 }, { roughness: 1 }),
      site: surfaceMaterial("#7b895c", { pattern: "mottle", secondary: "#879064", scale: 12, tone: 0.12, bump: 0 }, { roughness: 1 }),
      roadP: surfaceMaterial("#cfc9bb", { scale: 4, tone: 0.12, bump: 0 }, { roughness: 0.9, side: THREE.DoubleSide }),
      roadS: surfaceMaterial("#bfb8a8", { scale: 4, tone: 0.12, bump: 0 }, { roughness: 0.92, side: THREE.DoubleSide }),
    }),
    [],
  );
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.5} receiveShadow material={mats.context} renderOrder={20}>
        <circleGeometry args={[2400, 64]} />
      </mesh>
      <mesh geometry={site} material={mats.site} receiveShadow renderOrder={10} />
      <mesh geometry={water} material={waterMat} position-y={0.2} />
      <mesh geometry={roadsP} material={mats.roadP} receiveShadow />
      <mesh geometry={roadsS} material={mats.roadS} receiveShadow />
    </group>
  );
}

const tmp = new THREE.Vector3();
function LabelProjector({ els, selectedId }: { els: MutableRefObject<Map<string, HTMLElement>>; selectedId: string | null }) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  useFrame(() => {
    for (const d of DISTRICTS) {
      const el = els.current.get(d.id);
      if (!el) continue;
      const [x, z] = toWorld(d.labelAt);
      tmp.set(x, (d.massingHeight || 4) + 14 + (d.id === selectedId ? 4 : 0), z).project(camera);
      const visible = tmp.z < 1 && Math.abs(tmp.x) < 1.02 && Math.abs(tmp.y) < 1.02;
      el.style.opacity = visible ? "1" : "0";
      el.style.transform = `translate(-50%, -100%) translate(${((tmp.x + 1) / 2) * size.width}px, ${((1 - tmp.y) / 2) * size.height}px)`;
    }
  });
  return null;
}

type Pose = [number, number, number, number, number, number];

/** Jalur tur: melingkari kawasan melewati setiap distrik (urut sudut terhadap pusat), lalu kembali ke awal. */
function buildTourCurve() {
  const pts = DISTRICTS.map((d) => {
    const [x, z] = toWorld(d.labelAt);
    return { id: d.id, x, z, a: Math.atan2(z, x) };
  }).sort((p, q) => p.a - q.a);
  const curve = new THREE.CatmullRomCurve3(
    pts.map((p) => new THREE.Vector3(p.x * 1.25, 210, p.z * 1.25)),
    true,
    "centripetal",
  );
  return { curve, stops: pts };
}

const TOUR_SECONDS = 48;

function EstateCamera({ selectedId, reducedMotion, apiRef, wheelActive, pose: poseOverride }: { selectedId: string | null; reducedMotion: boolean; apiRef?: MutableRefObject<EstateCameraApi | null>; wheelActive: boolean; pose?: Pose }) {
  const ref = useRef<CameraControls>(null);
  const first = useRef(true);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const d = getDistrict(selectedId);
    const pose = poseOverride ?? (d ? districtFocusPose(d) : OVERVIEW);
    void c.setLookAt(...pose, !reducedMotion && !first.current);
    first.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, reducedMotion]);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    c.setBoundary(new THREE.Box3(new THREE.Vector3(-650, -5, -520), new THREE.Vector3(650, 80, 520)));
  }, []);
  useEffect(() => {
    if (ref.current) ref.current.mouseButtons.wheel = wheelActive ? CameraControlsImpl.ACTION.DOLLY : CameraControlsImpl.ACTION.NONE;
  }, [wheelActive]);
  // Tur terbang: posisi & arah pandang dari kurva; berhenti saat pengguna menyeret kamera.
  const tour = useRef<{ t: number; onStop: () => void; onDistrict: (id: string | null) => void; last: string | null } | null>(null);
  const tourPath = useMemo(() => buildTourCurve(), []);
  const invalidate = useThree((s) => s.invalidate);
  const tmpP = useMemo(() => new THREE.Vector3(), []);
  const tmpT = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, delta) => {
    const tr = tour.current;
    const c = ref.current;
    if (!tr || !c) return;
    tr.t = (tr.t + Math.min(delta, 0.05) / TOUR_SECONDS) % 1;
    tourPath.curve.getPointAt(tr.t, tmpP);
    tourPath.curve.getPointAt((tr.t + 0.12) % 1, tmpT);
    // pandang ke depan dan ke bawah, sedikit ke arah pusat kawasan
    tmpT.set(tmpT.x * 0.6, 0, tmpT.z * 0.6);
    void c.setLookAt(tmpP.x, tmpP.y, tmpP.z, tmpT.x, tmpT.y, tmpT.z, true);
    let near: string | null = null;
    let best = 220 * 220;
    for (const s of tourPath.stops) {
      const d2 = (s.x * 1.25 - tmpP.x) ** 2 + (s.z * 1.25 - tmpP.z) ** 2;
      if (d2 < best) {
        best = d2;
        near = s.id;
      }
    }
    if (near !== tr.last) {
      tr.last = near;
      tr.onDistrict(near);
    }
    invalidate();
  });
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const stop = () => {
      if (!tour.current) return;
      const done = tour.current.onStop;
      tour.current = null;
      done();
    };
    c.addEventListener("controlstart", stop);
    return () => c.removeEventListener("controlstart", stop);
  }, []);

  useEffect(() => {
    if (!apiRef) return;
    apiRef.current = {
      zoom: (dir) => void ref.current?.dolly(dir * 90, !reducedMotion),
      rotate: (dir) => void ref.current?.rotate((dir * Math.PI) / 8, 0, !reducedMotion),
      overview: () => void ref.current?.setLookAt(...OVERVIEW, !reducedMotion),
      startTour: (onDistrict, onStop) => {
        tour.current = { t: 0, onDistrict, onStop, last: null };
        invalidate();
      },
      stopTour: () => {
        if (!tour.current) return;
        const done = tour.current.onStop;
        tour.current = null;
        done();
        void ref.current?.setLookAt(...OVERVIEW, true);
      },
    };
    return () => {
      apiRef.current = null;
    };
  }, [apiRef, reducedMotion, invalidate]);
  return (
    <CameraControls
      ref={ref}
      makeDefault
      minDistance={60}
      maxDistance={1500}
      maxPolarAngle={Math.PI * 0.44}
      smoothTime={0.7}
      draggingSmoothTime={0.15}
    />
  );
}

export interface EstateCameraApi {
  zoom: (dir: -1 | 1) => void;
  rotate: (dir: -1 | 1) => void;
  overview: () => void;
  /** Tur terbang mengelilingi distrik (tidak dipakai saat reduced motion). */
  startTour: (onDistrict: (id: string | null) => void, onStop: () => void) => void;
  stopTour: () => void;
}

export default function EstateCanvas({
  selectedId,
  hoveredId,
  onSelect,
  onHover,
  layers,
  lighting,
  quality,
  reducedMotion,
  ambient,
  inView,
  onReady,
  onContextLost,
  apiRef,
  wheelActive = false,
  className,
  pose,
  hideLabels = false,
}: {
  pose?: Pose;
  hideLabels?: boolean;
  selectedId: string | null;
  hoveredId: string | null;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  layers: MasterplanLayers;
  lighting: LightingPreset;
  quality: ResolvedQuality;
  reducedMotion: boolean;
  ambient: boolean;
  inView: boolean;
  onReady?: () => void;
  onContextLost?: () => void;
  apiRef?: MutableRefObject<EstateCameraApi | null>;
  wheelActive?: boolean;
  className?: string;
}) {
  const settings = QUALITY_SETTINGS[quality];
  const [dpr, setDpr] = useState(settings.dpr[1]);
  const animate = ambient && !reducedMotion;
  const { buildings, trees } = useMemo(() => buildEstateInstances(settings.treeDensity), [settings.treeDensity]);
  const labelEls = useRef(new Map<string, HTMLElement>());

  return (
    <div className={className}>
      <Canvas
        className="!absolute inset-0"
        shadows={settings.shadows ? "percentage" : false}
        dpr={[settings.dpr[0], Math.min(dpr, settings.dpr[1])]}
        frameloop={!inView ? "never" : animate ? "always" : "demand"}
        gl={{ antialias: settings.antialias, powerPreference: "high-performance", logarithmicDepthBuffer: false, toneMapping: TONE_MAPPING }}
        camera={{ position: [60, 560, 640], fov: 40, near: 2, far: 6000 }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            onContextLost?.();
          });
          onReady?.();
        }}
        onPointerMissed={() => onHover(null)}
      >
        <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(1, d - 0.5))} />
        <SceneLighting
          preset={lighting}
          shadows={settings.shadows}
          shadowMapSize={settings.shadowMapSize * 2}
          shadowExtent={620}
          sunDistanceScale={9}
          fogRange={[1200, 3600]}
          environmentResolution={quality === "lite" ? 64 : 256}
        />
        <EstateCamera selectedId={selectedId} reducedMotion={reducedMotion} apiRef={apiRef} wheelActive={wheelActive} pose={pose} />
        <EstateGround animate={animate} lighting={lighting} />
        {layers.districts &&
          DISTRICTS.map((d) => (
            <DistrictPlate
              key={d.id}
              district={d}
              selected={d.id === selectedId}
              hovered={d.id === hoveredId}
              dimmed={!!selectedId && d.id !== selectedId}
              onSelect={onSelect}
              onHover={onHover}
            />
          ))}
        <EstateBuildings
          items={buildings}
          selectedDistrict={selectedId}
          shadows={settings.shadows}
          realistic={quality !== "lite"}
          fallback={<Buildings items={buildings} selectedDistrict={selectedId} shadows={settings.shadows} />}
        />
        <Trees items={trees} animate={animate} castShadow={false} realistic={quality !== "lite"} lod={{ near: 0, mid: 0 }} />
        <LabelProjector els={labelEls} selectedId={selectedId} />
      </Canvas>
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        {layers.districts &&
          !hideLabels &&
          DISTRICTS.map((d) => (
            <button
              key={d.id}
              type="button"
              tabIndex={-1}
              ref={(el) => {
                if (el) labelEls.current.set(d.id, el);
                else labelEls.current.delete(d.id);
              }}
              onClick={() => onSelect(d.id)}
              style={{ opacity: 0 }}
              className={`pointer-events-auto absolute left-0 top-0 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold shadow-sm transition-colors ${
                d.id === selectedId ? "z-10 border-bronze bg-ink text-paper" : "border-ink/10 bg-paper/90 text-ink hover:bg-paper"
              }`}
            >
              {d.name}
            </button>
          ))}
      </div>
    </div>
  );
}
