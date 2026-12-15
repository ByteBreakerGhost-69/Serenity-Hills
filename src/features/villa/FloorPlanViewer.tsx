"use client";

import { useRef, useState } from "react";
import { FileImage } from "lucide-react";
import type { FloorId } from "@/content/types";
import { FLOORS } from "@/content/villa";
import { BLUEPRINT_ASSET } from "@/content/residences";
import { usePanZoom } from "@/lib/usePanZoom";
import { ZoomControls } from "@/components/ui/ZoomControls";
import { ZoomableImageDialog } from "@/components/ui/ZoomableImageDialog";
import { FloorPlanSvg } from "./FloorPlanSvg";

export function FloorTabs({
  value,
  onChange,
  label = "Pilih lantai denah",
  idPrefix,
}: {
  value: FloorId;
  onChange: (f: FloorId) => void;
  label?: string;
  idPrefix: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex rounded-[2px] border border-ink/15 bg-paper p-1">
      {FLOORS.map((f) => {
        const selected = value === f.id;
        return (
          <button
            key={f.id}
            id={`${idPrefix}-tab-${f.id}`}
            role="tab"
            type="button"
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(f.id)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                e.preventDefault();
                const next = f.id === "GF" ? "FF" : "GF";
                onChange(next);
                document.getElementById(`${idPrefix}-tab-${next}`)?.focus();
              }
            }}
            className={`min-h-10 rounded-[2px] px-4 text-sm font-semibold transition-colors ${
              selected ? "bg-ink text-paper" : "text-ink/70 hover:text-ink"
            }`}
          >
            {f.label}
          </button>
        );
      })}
    </div>
  );
}

export function FloorPlanViewer({
  floor,
  onFloorChange,
  selectedRoomId,
  onSelectRoom,
  hoveredRoomId = null,
  onHoverRoom,
}: {
  hoveredRoomId?: string | null;
  onHoverRoom?: (id: string | null) => void;
  floor: FloorId;
  onFloorChange: (f: FloorId) => void;
  selectedRoomId: string | null;
  onSelectRoom: (id: string) => void;
}) {
  const pzRef = useRef<HTMLDivElement>(null);
  const pz = usePanZoom(pzRef, { maxK: 5 });
  const [localHover, setLocalHover] = useState<string | null>(null);
  const hovered = onHoverRoom ? hoveredRoomId : localHover;
  const setHovered = onHoverRoom ?? setLocalHover;
  const [lightbox, setLightbox] = useState(false);
  const floorLabel = FLOORS.find((f) => f.id === floor)!.label;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FloorTabs value={floor} onChange={onFloorChange} idPrefix="plan" />
        <button
          type="button"
          onClick={() => setLightbox(true)}
          className="inline-flex min-h-10 items-center gap-2 rounded-[2px] border border-ink/20 px-3 text-sm font-semibold hover:bg-paper"
        >
          <FileImage className="h-4 w-4" aria-hidden /> Lihat blueprint asli
        </button>
      </div>

      <div
        id="plan-panel"
        role="tabpanel"
        aria-labelledby={`plan-tab-${floor}`}
        className="relative overflow-hidden rounded-[2px] border hairline bg-paper"
      >
        <div
          ref={pzRef}
          {...pz.handlers}
          tabIndex={0}
          aria-label={`Kanvas denah ${floorLabel}. Seret untuk menggeser, gunakan tombol zoom atau tombol plus/minus. Pilih ruang dengan Tab lalu Enter.`}
          className="relative aspect-[34/45] max-h-[78vh] w-full touch-none overflow-hidden sm:aspect-[4/5] lg:aspect-[34/45]"
        >
          <div className="absolute inset-0 p-3" style={pz.style}>
            <FloorPlanSvg
              floor={floor}
              selectedRoomId={selectedRoomId}
              hoveredRoomId={hovered}
              onHover={setHovered}
              onSelect={onSelectRoom}
              title={`Denah konseptual ${floorLabel} Private Villa`}
            />
          </div>
          {pz.hint && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-ink/40 text-sm font-semibold text-paper">
              Klik denah dulu atau tahan Ctrl untuk zoom dengan scroll
            </div>
          )}
        </div>
        <ZoomControls
          className="absolute right-3 top-3"
          onZoomIn={pz.zoomIn}
          onZoomOut={pz.zoomOut}
          onReset={pz.reset}
          onFullscreen={() => setLightbox(true)}
        />
        <p className="absolute bottom-2 left-3 rounded-[2px] bg-paper/90 px-2 py-1 text-[0.7rem] text-slate tabular">
          Zoom {Math.round(pz.transform.k * 100)}%
        </p>
      </div>

      <ZoomableImageDialog
        open={lightbox}
        onClose={() => setLightbox(false)}
        asset={BLUEPRINT_ASSET}
        caption="Blueprint referensi asli dari pemilik proyek (gambar raster konsep, skala tertulis 1:100 — tidak dapat diukur dari layar)."
      />
    </div>
  );
}
