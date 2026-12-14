"use client";

import Image from "next/image";
import { useRef } from "react";
import type { AssetReference } from "@/content/types";
import { usePanZoom } from "@/lib/usePanZoom";
import { Dialog } from "./Dialog";
import { ZoomControls } from "./ZoomControls";

/** Lightbox resolusi tinggi dengan zoom/pan (dipakai untuk blueprint asli). */
export function ZoomableImageDialog({
  open,
  onClose,
  asset,
  caption,
}: {
  open: boolean;
  onClose: () => void;
  asset: AssetReference;
  caption?: string;
}) {
  return (
    <Dialog open={open} onClose={onClose} label={asset.alt}>
      <Inner asset={asset} caption={caption} />
    </Dialog>
  );
}

function Inner({ asset, caption }: { asset: AssetReference; caption?: string }) {
  const pzRef = useRef<HTMLDivElement>(null);
  const pz = usePanZoom(pzRef, { maxK: 8 });
  return (
    <div className="flex flex-col gap-3">
      <div
        ref={pzRef}
        {...pz.handlers}
        tabIndex={0}
        aria-label="Gambar dapat digeser dan diperbesar. Gunakan panah dan tombol plus/minus."
        className="relative mt-12 touch-none overflow-hidden rounded-[2px] bg-ink-soft"
        style={{ aspectRatio: `${asset.width} / ${asset.height}`, maxHeight: "78vh" }}
      >
        <div className="absolute inset-0" style={pz.style}>
          <Image src={asset.src} alt={asset.alt} fill sizes="100vw" loading="eager" className="object-contain" draggable={false} />
        </div>
        <ZoomControls className="absolute right-3 top-3" onZoomIn={pz.zoomIn} onZoomOut={pz.zoomOut} onReset={pz.reset} />
      </div>
      <div className="flex flex-col gap-1 text-sm text-paper/80 sm:flex-row sm:items-start sm:justify-between">
        <p>{caption ?? asset.alt}</p>
        <p className="text-xs text-paper/60 sm:max-w-sm sm:text-right">
          Sumber: {asset.source}. {asset.license}.
        </p>
      </div>
    </div>
  );
}
