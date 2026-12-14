"use client";

import { CameraControls, CameraControlsImpl, PerformanceMonitor } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { DISTRICTS, DISTRICT_CATEGORY_META, SITE_BOUNDARY, getDistrict } from "@/content/estate";
import type { District } from "@/content/types";
import { SceneLighting } from "@/features/scene/SceneLighting";
import { QUALITY_SETTINGS, type LightingPreset, type ResolvedQuality } from "@/features/scene/quality";
import { Trees } from "@/features/scene/Trees";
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
  const meta = DISTRICT_CATEGORY_META[district.category];
  const color = useMemo(() => {
    const c = new THREE.Color(meta.fill);
    if (selected) c.lerp(new THREE.Color("#ffffff"), 0.15);
    else if (hovered) c.lerp(new THREE.Color("#ffffff"), 0.25);
    else if (dimmed) c.lerp(new THREE.Color("#8d9384"), 0.35);
    return c;
  }, [meta, selected, hovered, dimmed]);
  const edges = useMemo(() => new THREE.EdgesGeometry(geo, 30), [geo]);
  return (
    <group position-y={selected ? 0.3 : 0}>
      <mesh
        geometry={geo}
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
        <meshStandardMaterial color={color} roughness={0.95} />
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
      <instancedMesh ref={bodyRef} args={[geo.body, undefined, items.length]} castShadow={shadows} receiveShadow>
        <meshStandardMaterial roughness={0.85} />
      </instancedMesh>
      <instancedMesh ref={roofRef} args={[geo.roof, undefined, roofed.length]} castShadow={shadows}>
        <meshStandardMaterial color="#454b51" roughness={0.8} flatShading />
      </instancedMesh>
      {domes.map((d) => (
        <mesh key={`${d.x}-${d.z}`} position={[d.x, 1.2 + d.h, d.z]} castShadow={shadows}>
          <sphereGeometry args={[8, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#d9cfa9" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
});

function EstateGround({ animate }: { animate: boolean }) {
  const site = useMemo(() => plateGeometry(shapeFromPolygon(SITE_BOUNDARY), 0.8), []);
  const water = useMemo(() => plateGeometry(waterShapes(), 1.5), []);
  const roadsP = useMemo(() => roadGeometry("primary"), []);
  const roadsS = useMemo(() => roadGeometry("secondary"), []);
  const waterMat = useWaterMaterial("#2b6672", "#79b7bd", 0.06);
  useAnimatedWater(waterMat, animate);
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.5} receiveShadow>
        <circleGeometry args={[2400, 64]} />
        <meshStandardMaterial color="#7d8a64" roughness={1} />
      </mesh>
      <mesh geometry={site} receiveShadow>
        <meshStandardMaterial color="#a8b48d" roughness={1} />
      </mesh>
      <mesh geometry={water} material={waterMat} position-y={0.2} />
      <mesh geometry={roadsP} receiveShadow>
        <meshStandardMaterial color="#f3efe6" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={roadsS} receiveShadow>
        <meshStandardMaterial color="#e9e3d6" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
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
  useEffect(() => {
    if (!apiRef) return;
    apiRef.current = {
      zoom: (dir) => void ref.current?.dolly(dir * 90, !reducedMotion),
      rotate: (dir) => void ref.current?.rotate((dir * Math.PI) / 8, 0, !reducedMotion),
      overview: () => void ref.current?.setLookAt(...OVERVIEW, !reducedMotion),
    };
    return () => {
      apiRef.current = null;
    };
  }, [apiRef, reducedMotion]);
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
        shadows={settings.shadows}
        dpr={[settings.dpr[0], Math.min(dpr, settings.dpr[1])]}
        frameloop={!inView ? "never" : animate ? "always" : "demand"}
        gl={{ antialias: settings.antialias, powerPreference: "high-performance", logarithmicDepthBuffer: false }}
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
        />
        <EstateCamera selectedId={selectedId} reducedMotion={reducedMotion} apiRef={apiRef} wheelActive={wheelActive} pose={pose} />
        <EstateGround animate={animate} />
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
        <Buildings items={buildings} selectedDistrict={selectedId} shadows={settings.shadows} />
        <Trees items={trees} animate={animate} castShadow={false} />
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
