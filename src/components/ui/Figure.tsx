import Image from "next/image";
import type { AssetReference } from "@/content/types";
import { StatusChip } from "./StatusChip";

/** Gambar dengan rasio tetap (tanpa layout shift). Label status opsional; status kawasan diumumkan sekali di hero & footer. */
export function Figure({
  asset,
  className = "",
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority = false,
  showStatus = false,
  ratio,
}: {
  asset: AssetReference;
  className?: string;
  sizes?: string;
  priority?: boolean;
  showStatus?: boolean;
  ratio?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden bg-limestone-soft ${className}`}
      style={{ aspectRatio: ratio ?? `${asset.width} / ${asset.height}` }}
    >
      <Image
        src={asset.src}
        alt={asset.alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover transition-transform duration-[1200ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.03]"
      />
      {showStatus && (
        <div className="pointer-events-none absolute bottom-3 left-3">
          <StatusChip status={asset.status} tone="dark" className="bg-ink/55 backdrop-blur-sm" />
        </div>
      )}
    </div>
  );
}
