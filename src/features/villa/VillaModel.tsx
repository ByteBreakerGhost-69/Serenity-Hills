"use client";

import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { FloorId, Room } from "@/content/types";
import { VILLA_ROOMS } from "@/content/villa";
import { activeFloorFor, type ViewMode } from "./explorer-state";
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
  living: "#cdb798",
  bedroom: "#c2a988",
  bath: "#c6cdcf",
  service: "#cbc4b7",
  outdoor: "#b5a487",
  circulation: "#d2c6b0",
  void: "#000000",
  water: "#000000",
};
const SELECTED = new THREE.Color("#a68a62");
const HOVER = new THREE.Color("#e7dcc6");

export interface VillaModelProps {
  viewMode: ViewMode;
  cutaway: boolean;
  exploded: boolean;
  selectedRoomId: string | null;
  onSelectRoom?: (id: string) => void;
  windowGlow: number;
  reducedMotion: boolean;
  interactive?: boolean;
}

function useMaterials() {
  return useMemo(
    () => ({
      wall: new THREE.MeshStandardMaterial({ color: "#ece6da", roughness: 0.88 }),
      wallFF: new THREE.MeshStandardMaterial({ color: "#efe9de", roughness: 0.88 }),
      glass: new THREE.MeshStandardMaterial({
        color: "#93aab3",
        roughness: 0.08,
        metalness: 0.25,
        transparent: true,
        opacity: 0.42,
        emissive: new THREE.Color("#ffc98a"),
        emissiveIntensity: 0,
        depthWrite: false,
      }),
      frame: new THREE.MeshStandardMaterial({ color: "#2f2a24", roughness: 0.55, metalness: 0.3 }),
      stone: new THREE.MeshStandardMaterial({ color: "#8c8476", roughness: 0.95 }),
      slab: new THREE.MeshStandardMaterial({ color: "#d8d0c2", roughness: 0.9 }),
      roof: new THREE.MeshStandardMaterial({ color: "#3b4249", roughness: 0.75, side: THREE.DoubleSide, flatShading: true }),
      fascia: new THREE.MeshStandardMaterial({ color: "#e9e2d4", roughness: 0.8 }),
      timber: new THREE.MeshStandardMaterial({ color: "#8a6a4a", roughness: 0.7 }),
      furniture: new THREE.MeshStandardMaterial({ color: "#efe7d8", roughness: 0.9 }),
      column: new THREE.MeshStandardMaterial({ color: "#f1ece2", roughness: 0.7 }),
      line: new THREE.MeshBasicMaterial({ color: "#f4f1ea" }),
      railGlass: new THREE.MeshStandardMaterial({ color: "#b8cbd1", transparent: true, opacity: 0.3, roughness: 0.05, depthWrite: false }),
    }),
    [],
  );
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
}: {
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
      map.set(
        r.id,
        new THREE.MeshStandardMaterial({
          color: r.kind === "void" ? "#a68a62" : TILE_COLOR[r.kind],
          roughness: 0.85,
          transparent: r.kind === "void",
          opacity: r.kind === "void" ? 0.18 : 1,
        }),
      );
    }
    return map;
  }, [rooms]);

  const invalidate = useThree((st) => st.invalidate);
  useEffect(() => {
    for (const r of rooms) {
      const m = mats.get(r.id)!;
      const base = new THREE.Color(r.kind === "void" ? "#a68a62" : TILE_COLOR[r.kind]);
      if (r.id === selectedRoomId) m.color.copy(SELECTED);
      else if (r.id === hoveredId) m.color.copy(base).lerp(HOVER, 0.55);
      else m.color.copy(base);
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
}: VillaModelProps) {
  const mats = useMaterials();
  const [hovered, setHovered] = useState<string | null>(null);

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
    mats.glass.emissiveIntensity = windowGlow;
    invalidate();
  }, [mats, windowGlow, invalidate]);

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

  const selectedRoom = VILLA_ROOMS.find((r) => r.id === selectedRoomId);

  return (
    <group>
      {/* Lantai dasar */}
      <group>
        <mesh geometry={statics.plinth} material={mats.stone} receiveShadow castShadow onClick={stopEvent} />
        <RoomTiles
          floor="GF"
          interactive={interactive && activeFloor === "GF"}
          selectedRoomId={selectedRoomId}
          hoveredId={hovered}
          setHovered={setHovered}
          onSelectRoom={onSelectRoom}
        />
        <FloorWalls floor="GF" cut={gfCut} mats={mats} />
        <mesh geometry={statics.stairsGF} material={mats.timber} castShadow receiveShadow />
        <mesh geometry={statics.furnGF} material={mats.furniture} castShadow receiveShadow />
        <mesh geometry={statics.parking} material={mats.line} />
        <mesh geometry={statics.facade.columns} material={mats.column} castShadow visible={viewMode === "whole"} />
      </group>

      {/* Lantai 2 */}
      <group ref={ffRef}>
        <mesh geometry={statics.slab} material={mats.slab} castShadow receiveShadow onClick={stopEvent} />
        <mesh geometry={statics.facade.garageSlab} material={mats.slab} castShadow receiveShadow />
        <RoomTiles
          floor="FF"
          interactive={interactive && activeFloor === "FF"}
          selectedRoomId={selectedRoomId}
          hoveredId={hovered}
          setHovered={setHovered}
          onSelectRoom={onSelectRoom}
        />
        <FloorWalls floor="FF" cut={ffCut} mats={mats} />
        <mesh geometry={statics.stairsFF} material={mats.timber} />
        <mesh geometry={statics.furnFF} material={mats.furniture} castShadow receiveShadow />
        <mesh geometry={statics.facade.glassRail} material={mats.railGlass} renderOrder={2} />
        <mesh geometry={statics.facade.railTop} material={mats.frame} />
      </group>

      {/* Atap */}
      <group ref={roofRef}>
        <group onClick={stopEvent} onPointerOver={stopEvent}>
          <mesh geometry={statics.roof.roofs} material={mats.roof} castShadow receiveShadow />
          <mesh geometry={statics.roof.fascia} material={mats.fascia} castShadow />
        </group>
      </group>

      {selectedRoom && selectedRoom.floor === activeFloor && <SelectionVolume room={selectedRoom} />}
    </group>
  );
}

export { FF_LEVEL, GF_LEVEL };
