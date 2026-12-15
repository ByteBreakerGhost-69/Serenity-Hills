import type { FloorId } from "@/content/types";
import { getRoom } from "@/content/villa";
import type { LightingPreset, QualityPreset } from "@/features/scene/quality";

export type ViewMode = "whole" | FloorId;
export type CameraPreset = "iso" | "front" | "side" | "rear" | "top";

export interface ExplorerState {
  viewMode: ViewMode;
  /** Lantai yang tampil di denah 2D. */
  planFloor: FloorId;
  selectedRoomId: string | null;
  /** Ruang yang sedang disorot (hover) — dibagi denah 2D dan model 3D. */
  hoveredRoomId: string | null;
  cutaway: boolean;
  exploded: boolean;
  hotspots: boolean;
  lighting: LightingPreset;
  quality: QualityPreset;
  ambient: boolean;
  /** Meningkat setiap kali kamera harus diarahkan ulang (preset / reset / fokus ruang). */
  cameraRequest: { preset: CameraPreset | "focus" | "floor"; nonce: number };
}

export type ExplorerAction =
  | { type: "setViewMode"; mode: ViewMode }
  | { type: "setPlanFloor"; floor: FloorId }
  | { type: "selectRoom"; id: string | null }
  | { type: "hoverRoom"; id: string | null }
  | { type: "setExploded"; value: boolean }
  | { type: "toggle"; key: "cutaway" | "exploded" | "hotspots" | "ambient" }
  | { type: "setLighting"; lighting: LightingPreset }
  | { type: "setQuality"; quality: QualityPreset }
  | { type: "camera"; preset: CameraPreset }
  | { type: "reset" };

export function initialExplorerState(init?: { floor?: string | null; room?: string | null; reducedMotion?: boolean }): ExplorerState {
  const room = getRoom(init?.room ?? null);
  const floorFromParam: FloorId | null = init?.floor === "2" ? "FF" : init?.floor === "1" ? "GF" : null;
  const viewMode: ViewMode = room ? room.floor : floorFromParam ?? "whole";
  return {
    viewMode,
    planFloor: room?.floor ?? floorFromParam ?? "GF",
    selectedRoomId: room?.id ?? null,
    hoveredRoomId: null,
    cutaway: false,
    exploded: false,
    hotspots: true,
    lighting: "afternoon",
    quality: "auto",
    ambient: !init?.reducedMotion,
    cameraRequest: { preset: room ? "focus" : viewMode === "whole" ? "iso" : "floor", nonce: 0 },
  };
}

const bump = (s: ExplorerState, preset: ExplorerState["cameraRequest"]["preset"]) => ({ preset, nonce: s.cameraRequest.nonce + 1 });

export function explorerReducer(state: ExplorerState, action: ExplorerAction): ExplorerState {
  switch (action.type) {
    case "setViewMode": {
      const keepRoom = action.mode !== "whole" && getRoom(state.selectedRoomId)?.floor === action.mode;
      return {
        ...state,
        viewMode: action.mode,
        planFloor: action.mode === "whole" ? state.planFloor : action.mode,
        selectedRoomId: keepRoom || action.mode === "whole" ? state.selectedRoomId : null,
        exploded: action.mode === "whole" ? state.exploded : false,
        cameraRequest: bump(state, action.mode === "whole" ? "iso" : "floor"),
      };
    }
    case "setPlanFloor": {
      const keepRoom = getRoom(state.selectedRoomId)?.floor === action.floor;
      return {
        ...state,
        planFloor: action.floor,
        viewMode: state.viewMode === "whole" ? "whole" : action.floor,
        selectedRoomId: keepRoom ? state.selectedRoomId : null,
        cameraRequest: state.viewMode === "whole" ? state.cameraRequest : bump(state, "floor"),
      };
    }
    case "selectRoom": {
      if (action.id === null) {
        return { ...state, selectedRoomId: null, cameraRequest: bump(state, state.viewMode === "whole" ? "iso" : "floor") };
      }
      const room = getRoom(action.id);
      if (!room) return state;
      return {
        ...state,
        selectedRoomId: room.id,
        viewMode: room.floor,
        planFloor: room.floor,
        exploded: false,
        cameraRequest: bump(state, "focus"),
      };
    }
    case "hoverRoom":
      return state.hoveredRoomId === action.id ? state : { ...state, hoveredRoomId: action.id };
    case "setExploded":
      return state.exploded === action.value || state.viewMode !== "whole" ? state : { ...state, exploded: action.value };
    case "toggle":
      return { ...state, [action.key]: !state[action.key] };
    case "setLighting":
      return { ...state, lighting: action.lighting };
    case "setQuality":
      return { ...state, quality: action.quality };
    case "camera":
      return { ...state, cameraRequest: bump(state, action.preset) };
    case "reset":
      return {
        ...state,
        viewMode: "whole",
        selectedRoomId: null,
        cutaway: false,
        exploded: false,
        cameraRequest: bump(state, "iso"),
      };
    default:
      return state;
  }
}

/** Query string yang dapat dibagikan: ?lantai=1|2&ruang=ID */
export function explorerSearch(state: Pick<ExplorerState, "viewMode" | "selectedRoomId">): string {
  const params = new URLSearchParams();
  if (state.viewMode !== "whole") params.set("lantai", state.viewMode === "GF" ? "1" : "2");
  if (state.selectedRoomId) params.set("ruang", state.selectedRoomId);
  const s = params.toString();
  return s ? `?${s}` : "";
}

/** Lantai yang ruangnya dapat dipilih langsung di 3D untuk kombinasi tampilan saat ini. */
export function activeFloorFor(viewMode: ViewMode, cutaway: boolean, exploded: boolean): FloorId | null {
  if (viewMode === "whole") return cutaway && !exploded ? "FF" : null;
  return viewMode;
}
