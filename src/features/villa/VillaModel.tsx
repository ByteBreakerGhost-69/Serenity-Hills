"use client";

import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { VillaFurniture } from "./VillaFurniture";
import type { FloorId, Room } from "@/content/types";
import { VILLA_ROOMS } from "@/content/villa";
import { activeFloorFor, type ViewMode } from "./explorer-state";
import { applySurface, glassMaterial, surfaceMaterial, type SurfaceOptions } from "@/features/scene/materials";
import {
  FF_LEVEL,
  GF_LEVEL,
  buildFacadeDetails,
  buildFirstFloorSlab,
  buildFurniture,
  buildParkingLines,
  buildPlinth,
  buildRoof,
  buildStairs,
  buildWalls,
  floorLevel,
  wx,
  wz,
} from "./villa-geometry";

const CUT_HEIGHT = 1.35;

const TILE_COLOR: Record<Room["kind"], string> = {
  living: "#b59772",
  bedroom: "#aa8b68",
  bath: "#b3b7b4",
  service: "#aaa498",
  outdoor: "#a5977f",
  circulation: "#c4b9a4",
  void: "#000000",
  water: "#000000",
};
const SELECTED = new THREE.Color("#c08f3e");
const HOVER = new THREE.Color("#e7dcc6");

export interface VillaModelProps {
  viewMode: ViewMode;
  cutaway: boolean;
  exploded: boolean;
  selectedRoomId: string | null;
  onSelectRoom?: (id: string) => void;
  windowGlow: number;
  reducedMotion: boolean;
  detail?: boolean;
  interactive?: boolean;
  /**
   * Cangkang bangunan dari GLB Blender (scripts/blender/build_villa.py), sudah di-clone.
   * Null → geometri prosedural (preset Ringan, saat memuat, dan fallback bila GLB gagal).
   */
  shell?: THREE.Object3D | null;
  /** Atlas ambient occlusion hasil bake Blender (UV0 GLB); hanya untuk material cangkang GLB. */
  aoMap?: THREE.Texture | null;
  /** Hover terkendali dari luar (penjelajah): sorotan ruang sinkron dengan denah 2D. */
  hoveredRoomId?: string | null;
  onHoverRoom?: (id: string | null) => void;
}

type ShellGroup = "GF" | "FF" | "ROOF";

interface ShellParts {
  groups: Record<ShellGroup, THREE.Group>;
  upper: Record<"GF" | "FF", THREE.Object3D[]>;
  piers: THREE.Object3D[];
}

/** Memetakan node GLB `<GRUP>__<bagian>__<material>` ke grup lantai dan material prosedural proyek. */
function buildShellParts(shell: THREE.Object3D, mats: ReturnType<typeof useMaterials>): ShellParts {
  const groups: Record<ShellGroup, THREE.Group> = { GF: new THREE.Group(), FF: new THREE.Group(), ROOF: new THREE.Group() };
  const upper: ShellParts["upper"] = { GF: [], FF: [] };
  const piers: THREE.Object3D[] = [];
  const meshes: THREE.Mesh[] = [];
  shell.updateMatrixWorld(true);
  shell.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
  });
  for (const mesh of meshes) {
    const [grp, part, matName] = mesh.name.split("__") as [ShellGroup, string, string];
    if (!groups[grp]) continue;
    const material =
      {
        plaster: grp === "FF" ? mats.wallFF : mats.wall,
        stone: mats.stone,
        roof: mats.roof,
        fascia: mats.fascia,
        frame: mats.frame,
        glass: mats.glass,
        timber: mats.timber,
        slab: mats.slab,
        railglass: mats.railGlass,
      }[(matName ?? "").replace(/_box$/, "")] ?? mats.wall;
    const transparent = material === mats.glass || material === mats.railGlass;
    mesh.material = material;
    mesh.castShadow = !transparent;
    mesh.receiveShadow = true;
    if (transparent) mesh.renderOrder = 2;
    groups[grp].attach(mesh); // mempertahankan transform kuantisasi meshopt
    if (part === "upper" && (grp === "GF" || grp === "FF")) upper[grp].push(mesh);
    if (part === "pier") piers.push(mesh);
  }
  return { groups, upper, piers };
}

function useMaterials(detail: boolean, aoMap: THREE.Texture | null = null) {
  return useMemo(() => {
    const k = detail ? 1 : 0; // preset ringan: tanpa relief
    // Preset Tinggi/Seimbang: detail tekstur PBR CC0; preset Ringan: prosedural saja (tanpa unduhan tekstur).
    const px = <T extends object>(o: T) => (detail ? o : {});
    const plaster = (color: string, aoBase: number) =>
      surfaceMaterial(
        color,
        { scale: 2.4, tone: 0.05, rough: 0.12, bump: 0.0018 * k, aoBase, aoStrength: 0.3, ...px({ pbr: "plaster" as const, pbrScale: 2.2, pbrStrength: 0.35, pbrNormal: 0.35 }) },
        { roughness: 0.9 },
      );
    const set = {
      wall: plaster("#ddd5c6", GF_LEVEL),
      wallFF: plaster("#e1dacc", FF_LEVEL),
      glass: glassMaterial(),
      frame: new THREE.MeshStandardMaterial({ color: "#2a2723", roughness: 0.42, metalness: 0.65 }),
      stone: surfaceMaterial(
        "#8f8677",
        detail
          ? { scale: 0.9, tone: 0.08, bump: 0, pbr: "stone", pbrScale: 1.4, pbrStrength: 1, pbrNormal: 1 }
          : { pattern: "ashlar", spacing: 0.3, joint: 0.28, scale: 0.9, tone: 0.18, bump: 0 },
        { roughness: 0.88 },
      ),
      slab: surfaceMaterial("#cfc7b8", { scale: 1.8, tone: 0.09, bump: 0.004 * k, ...px({ pbr: "paving" as const, pbrScale: 2.5, pbrStrength: 0.5, pbrNormal: 0.4 }) }, { roughness: 0.82 }),
      roof: surfaceMaterial(
        "#3f3c39",
        detail
          ? { scale: 1.1, tone: 0.1, rough: 0.2, bump: 0, pbr: "roof", pbrRoof: true, pbrScale: 2.0, pbrStrength: 0.9, pbrNormal: 1 }
          : { pattern: "courses", spacing: 0.24, joint: 0.45, scale: 1.1, tone: 0.2, rough: 0.3, bump: 0 },
        { roughness: 0.62, side: THREE.DoubleSide, flatShading: true },
      ),
      // Bingkai, pilaster, frieze, pita kanopi, dan fascia: putih terang seperti garis putih pada elevasi.
      fascia: surfaceMaterial("#f4f1ea", { scale: 1.2, tone: 0.04, bump: 0.002 * k, ...px({ pbr: "plaster" as const, pbrScale: 1.6, pbrStrength: 0.35, pbrNormal: 0.35 }) }, { roughness: 0.7 }),
      timber: surfaceMaterial(
        "#7d5b3f",
        detail
          ? { scale: 0.8, tone: 0.05, bump: 0, pbr: "timber", pbrColor: true, pbrScale: 1.6, pbrStrength: 1, pbrNormal: 0.8 }
          : { pattern: "planks", spacing: 0.16, joint: 0.45, scale: 0.8, tone: 0.1, bump: 0 },
        { roughness: 0.55 },
      ),
      furniture: surfaceMaterial("#d9d0c0", { scale: 0.35, tone: 0.12, bump: 0.003 * k }, { roughness: 0.96 }),
      column: surfaceMaterial(
        "#e3ddd0",
        { scale: 1.0, tone: 0.07, bump: 0.003 * k, aoBase: GF_LEVEL, aoStrength: 0.25, ...px({ pbr: "plaster" as const, pbrScale: 1.8, pbrStrength: 0.45, pbrNormal: 0.4 }) },
        { roughness: 0.68 },
      ),
      line: new THREE.MeshBasicMaterial({ color: "#d8d4ca" }),
      railGlass: glassMaterial("#a9c4c8", 0.18),
    };
    if (aoMap) {
      for (const m of [set.wall, set.wallFF, set.frame, set.stone, set.slab, set.roof, set.fascia, set.timber, set.column]) {
        m.aoMap = aoMap;
        m.aoMapIntensity = 1;
      }
    }
    return set;
  }, [detail, aoMap]);
}

/** Karakter lantai per jenis ruang (hanya material; data & ID ruang tidak berubah). */
function floorSurface(kind: Room["kind"], detail: boolean): SurfaceOptions {
  const k = detail ? 1 : 0;
  if (kind === "living" || kind === "bedroom") return { pattern: "planks", spacing: 0.2, joint: 0.3, scale: 0.8, tone: 0.08, bump: 0.003 * k };
  if (kind === "bath" || kind === "outdoor") return { pattern: "grid", spacing: 0.6, joint: 0.24, scale: 1.2, tone: 0.12, bump: 0.004 * k };
  if (kind === "circulation") return { pattern: "grid", spacing: 1.2, joint: 0.18, scale: 1.8, tone: 0.16, bump: 0.002 * k };
  return { scale: 1.2, tone: 0.14, bump: 0.003 * k };
}

function stopEvent(e: ThreeEvent<PointerEvent | MouseEvent>) {
  e.stopPropagation();
}

function FloorWalls({ floor, cut, mats }: { floor: FloorId; cut: number | null; mats: ReturnType<typeof useMaterials> }) {
  const walls = useMemo(() => buildWalls(floor, cut), [floor, cut]);
  useEffect(() => () => {
    walls.solid.dispose();
    walls.glass.dispose();
    walls.frame.dispose();
    walls.door.dispose();
  }, [walls]);
  return (
    <group onClick={stopEvent} onPointerOver={stopEvent}>
      <mesh geometry={walls.solid} material={floor === "GF" ? mats.wall : mats.wallFF} castShadow receiveShadow />
      <mesh geometry={walls.frame} material={mats.frame} castShadow />
      <mesh geometry={walls.door} material={mats.timber} castShadow />
      <mesh geometry={walls.glass} material={mats.glass} renderOrder={2} />
    </group>
  );
}

function RoomTiles({
  floor,
  interactive,
  selectedRoomId,
  hoveredId,
  setHovered,
  onSelectRoom,
  detail,
}: {
  detail: boolean;
  floor: FloorId;
  interactive: boolean;
  selectedRoomId: string | null;
  hoveredId: string | null;
  setHovered: (id: string | null) => void;
  onSelectRoom?: (id: string) => void;
}) {
  const rooms = useMemo(() => VILLA_ROOMS.filter((r) => r.floor === floor && r.kind !== "water"), [floor]);
  const tileGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const mats = useMemo(() => {
    const map = new Map<string, THREE.MeshStandardMaterial>();
    for (const r of rooms) {
      const m = new THREE.MeshStandardMaterial({
        color: r.kind === "void" ? "#a68a62" : TILE_COLOR[r.kind],
        roughness: r.kind === "living" || r.kind === "bedroom" ? 0.55 : 0.72,
        transparent: r.kind === "void",
        opacity: r.kind === "void" ? 0.18 : 1,
      });
      map.set(r.id, r.kind === "void" ? m : applySurface(m, floorSurface(r.kind, detail)));
    }
    return map;
  }, [rooms, detail]);
  useEffect(() => () => mats.forEach((m) => m.dispose()), [mats]);

  const invalidate = useThree((st) => st.invalidate);
  useEffect(() => {
    for (const r of rooms) {
      const m = mats.get(r.id)!;
      const base = new THREE.Color(r.kind === "void" ? "#a68a62" : TILE_COLOR[r.kind]);
      if (r.id === selectedRoomId) m.color.copy(SELECTED);
      else if (r.id === hoveredId) m.color.copy(base).lerp(HOVER, 0.55);
      else m.color.copy(base);
      // Sorotan tetap jelas walau tone mapping meredam warna.
      m.emissive.copy(SELECTED).multiplyScalar(r.id === selectedRoomId ? 0.18 : 0);
      if (r.kind === "void") m.opacity = r.id === selectedRoomId ? 0.55 : r.id === hoveredId ? 0.35 : 0.18;
    }
    invalidate();
  }, [rooms, mats, selectedRoomId, hoveredId, invalidate]);

  const y = floorLevel(floor);
  return (
    <group>
      {rooms.map((r) => {
        const thick = r.kind === "void" ? 0.02 : 0.05;
        return (
          <mesh
            key={r.id}
            geometry={tileGeo}
            material={mats.get(r.id)}
            position={[wx(r.rect.x + r.rect.w / 2), y + thick / 2 + 0.005, wz(r.rect.z + r.rect.d / 2)]}
            scale={[r.rect.w - 0.1, thick, r.rect.d - 0.1]}
            receiveShadow
            name={r.id}
            onClick={
              interactive
                ? (e) => {
                    e.stopPropagation();
                    if (e.delta > 6) return; // drag kamera, bukan klik
                    onSelectRoom?.(r.id);
                  }
                : undefined
            }
            onPointerOver={
              interactive
                ? (e) => {
                    e.stopPropagation();
                    setHovered(r.id);
                    document.body.style.cursor = "pointer";
                  }
                : undefined
            }
            onPointerOut={
              interactive
                ? () => {
                    setHovered(null);
                    document.body.style.cursor = "";
                  }
                : undefined
            }
          />
        );
      })}
    </group>
  );
}

function SelectionVolume({ room }: { room: Room }) {
  const h = room.floor === "GF" ? 2.4 : 2.2;
  const geo = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(room.rect.w - 0.2, h, room.rect.d - 0.2)), [room, h]);
  return (
    <lineSegments
      geometry={geo}
      position={[wx(room.rect.x + room.rect.w / 2), floorLevel(room.floor) + h / 2 + 0.05, wz(room.rect.z + room.rect.d / 2)]}
    >
      <lineBasicMaterial color="#a68a62" />
    </lineSegments>
  );
}

/** Model konseptual Private Villa. Seluruh geometri dibangun dari data ruang (src/content/villa.ts). */
export function VillaModel({
  viewMode,
  cutaway,
  exploded,
  selectedRoomId,
  onSelectRoom,
  windowGlow,
  reducedMotion,
  interactive = true,
  detail = true,
  shell = null,
  aoMap = null,
  hoveredRoomId = null,
  onHoverRoom,
}: VillaModelProps) {
  const mats = useMaterials(detail);
  // Material cangkang GLB memakai aoMap (UV0 atlas); kaca tetap material bersama agar cahaya jendela senja ikut.
  const shellMats = useMaterials(detail, aoMap);
  const parts = useMemo(
    () => (shell ? buildShellParts(shell, { ...shellMats, glass: mats.glass, railGlass: mats.railGlass }) : null),
    [shell, mats, shellMats],
  );
  const [localHover, setLocalHover] = useState<string | null>(null);
  const hovered = onHoverRoom ? hoveredRoomId : localHover;
  const setHovered = onHoverRoom ?? setLocalHover;

  const showFF = viewMode !== "GF";
  const showRoof = viewMode === "whole" && !cutaway;
  const gfCut = viewMode === "GF" ? CUT_HEIGHT : null;
  const ffCut = viewMode === "FF" || (viewMode === "whole" && cutaway) ? CUT_HEIGHT : null;
  const activeFloor: FloorId | null = activeFloorFor(viewMode, cutaway, exploded);

  const statics = useMemo(
    () => ({
      plinth: buildPlinth(),
      slab: buildFirstFloorSlab(),
      roof: buildRoof(),
      facade: buildFacadeDetails(),
      stairsGF: buildStairs("GF"),
      stairsFF: buildStairs("FF"),
      furnGF: buildFurniture("GF"),
      furnFF: buildFurniture("FF"),
      parking: buildParkingLines(),
    }),
    [],
  );

  const invalidate = useThree((st) => st.invalidate);
  useEffect(() => {
    // Objek Three.js bersifat imperatif; mutasi di effect (bukan saat render) adalah pola R3F yang disengaja.
    // eslint-disable-next-line react-hooks/immutability
    mats.glass.userData.glow.value = windowGlow;
    invalidate();
  }, [mats, windowGlow, invalidate]);
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);

  // Animasi posisi grup (refs, tanpa setState per frame)
  const ffRef = useRef<THREE.Group>(null);
  const roofRef = useRef<THREE.Group>(null);
  const ffTarget = !showFF ? 14 : exploded ? 4.5 : 0;
  const roofTarget = !showRoof ? 18 : exploded ? 10 : 0;

  /* eslint-disable react-hooks/immutability -- grup Three.js dianimasikan imperatif di render loop R3F, bukan state React */
  useFrame((_, delta) => {
    const step = (g: THREE.Group | null, target: number, hideAbove: number) => {
      if (!g) return;
      if (reducedMotion) g.position.y = target;
      else g.position.y = THREE.MathUtils.damp(g.position.y, target, 5, Math.min(delta, 0.05));
      if (Math.abs(g.position.y - target) < 0.01) g.position.y = target;
      else invalidate();
      g.visible = !(target >= hideAbove && g.position.y > hideAbove - 2);
    };
    step(ffRef.current, ffTarget, 14);
    step(roofRef.current, roofTarget, 18);
  });
  /* eslint-enable react-hooks/immutability */

  // Mode potongan pada cangkang GLB: bagian `upper` disembunyikan (tanpa clipping plane).
  useEffect(() => {
    if (!parts) return;
    parts.upper.GF.forEach((m) => (m.visible = gfCut === null));
    parts.upper.FF.forEach((m) => (m.visible = ffCut === null));
    parts.piers.forEach((m) => (m.visible = viewMode === "whole"));
    invalidate();
  }, [parts, gfCut, ffCut, viewMode, invalidate]);

  const selectedRoom = VILLA_ROOMS.find((r) => r.id === selectedRoomId);

  return (
    <group>
      {/* Lantai dasar */}
      <group>
        {parts ? (
          <group onClick={stopEvent} onPointerOver={stopEvent}>
            <primitive object={parts.groups.GF} />
          </group>
        ) : (
          <mesh geometry={statics.plinth} material={mats.stone} receiveShadow castShadow onClick={stopEvent} />
        )}
        <RoomTiles
          floor="GF"
          interactive={interactive && activeFloor === "GF"}
          selectedRoomId={selectedRoomId}
          hoveredId={hovered}
          setHovered={setHovered}
          onSelectRoom={onSelectRoom}
          detail={detail}
        />
        {!parts && (
          <>
            <FloorWalls floor="GF" cut={gfCut} mats={mats} />
            <mesh geometry={statics.stairsGF} material={mats.timber} castShadow receiveShadow />
            <mesh geometry={statics.facade.columns} material={mats.column} castShadow visible={viewMode === "whole"} />
          </>
        )}
        <VillaFurniture floor="GF" realistic={detail} fallback={<mesh geometry={statics.furnGF} material={mats.furniture} castShadow receiveShadow />} />
        <mesh geometry={statics.parking} material={mats.line} />
      </group>

      {/* Lantai 2 */}
      <group ref={ffRef}>
        {parts ? (
          <group onClick={stopEvent} onPointerOver={stopEvent}>
            <primitive object={parts.groups.FF} />
          </group>
        ) : (
          <>
            <mesh geometry={statics.slab} material={mats.slab} castShadow receiveShadow onClick={stopEvent} />
            <mesh geometry={statics.facade.garageSlab} material={mats.slab} castShadow receiveShadow />
          </>
        )}
        <RoomTiles
          floor="FF"
          interactive={interactive && activeFloor === "FF"}
          selectedRoomId={selectedRoomId}
          hoveredId={hovered}
          setHovered={setHovered}
          onSelectRoom={onSelectRoom}
          detail={detail}
        />
        {!parts && (
          <>
            <FloorWalls floor="FF" cut={ffCut} mats={mats} />
            <mesh geometry={statics.stairsFF} material={mats.timber} />
            <mesh geometry={statics.facade.glassRail} material={mats.railGlass} renderOrder={2} />
            <mesh geometry={statics.facade.railTop} material={mats.frame} />
          </>
        )}
        <VillaFurniture floor="FF" realistic={detail} fallback={<mesh geometry={statics.furnFF} material={mats.furniture} castShadow receiveShadow />} />
      </group>

      {/* Atap */}
      <group ref={roofRef}>
        <group onClick={stopEvent} onPointerOver={stopEvent}>
          {parts ? (
            <primitive object={parts.groups.ROOF} />
          ) : (
            <>
              <mesh geometry={statics.roof.roofs} material={mats.roof} castShadow receiveShadow />
              <mesh geometry={statics.roof.fascia} material={mats.fascia} castShadow />
            </>
          )}
        </group>
      </group>

      {selectedRoom && selectedRoom.floor === activeFloor && <SelectionVolume room={selectedRoom} />}
    </group>
  );
}

export { FF_LEVEL, GF_LEVEL };
