"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { DEFAULT_LAYERS } from "@/features/masterplan/MasterplanSvg";
import type { LightingPreset } from "@/features/scene/quality";
import type { OrthoView, Pose } from "@/features/villa/VillaCanvas";
import type { ViewMode } from "@/features/villa/explorer-state";

const VillaCanvas = dynamic(() => import("@/features/villa/VillaCanvas"), { ssr: false });
const EstateCanvas = dynamic(() => import("@/features/masterplan/EstateCanvas"), { ssr: false });

export interface Shot {
  scene: "villa" | "estate";
  pose: Pose;
  lighting: LightingPreset;
  viewMode?: ViewMode;
  selected?: string | null;
  /** Kamera ortografis untuk perbandingan elevasi. */
  ortho?: OrthoView;
  landscape?: boolean;
}

/** Panggung render statis untuk membuat aset galeri/poster dari model konseptual sendiri (dev only). */
export function CaptureStage({ shot }: { shot: Shot }) {
  const [ready, setReady] = useState(false);
  return (
    <div className="fixed inset-0 z-[200] bg-ink" data-capture-ready={ready ? "1" : "0"}>
      {shot.scene === "villa" ? (
        <VillaCanvas
          className="absolute inset-0"
          state={{ viewMode: shot.viewMode ?? "whole", cutaway: false, exploded: false, hotspots: false, selectedRoomId: null, cameraRequest: { preset: "iso", nonce: 0 }, ambient: false, lighting: shot.lighting }}
          quality="high"
          reducedMotion
          inView
          pose={shot.pose}
          ortho={shot.ortho}
          landscape={shot.landscape ?? true}
          onReady={() => setTimeout(() => setReady(true), 2500)}
        />
      ) : (
        <EstateCanvas
          className="absolute inset-0"
          selectedId={shot.selected ?? null}
          hoveredId={null}
          onSelect={() => {}}
          onHover={() => {}}
          layers={{ ...DEFAULT_LAYERS, districts: true }}
          lighting={shot.lighting}
          quality="high"
          reducedMotion
          ambient={false}
          inView
          pose={shot.pose}
          hideLabels
          onReady={() => setTimeout(() => setReady(true), 3500)}
        />
      )}
    </div>
  );
}
