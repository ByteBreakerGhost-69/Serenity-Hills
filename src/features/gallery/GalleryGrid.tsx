"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { GALLERY, GALLERY_CATEGORY_LABEL } from "@/content/gallery";
import type { GalleryCategory } from "@/content/types";
import { Dialog } from "@/components/ui/Dialog";
import { Figure } from "@/components/ui/Figure";
import { StatusChip } from "@/components/ui/StatusChip";

type Filter = GalleryCategory | "all";

export function GalleryGrid({ initialPhoto }: { initialPhoto?: string | null }) {
  const [filter, setFilter] = useState<Filter>("all");
  const items = GALLERY.filter((g) => filter === "all" || g.category === filter);
  const [openId, setOpenId] = useState<string | null>(GALLERY.some((g) => g.id === initialPhoto) ? initialPhoto! : null);
  const index = items.findIndex((g) => g.id === openId);
  const current = index >= 0 ? items[index] : null;

  const step = (dir: 1 | -1) => {
    if (index < 0) return;
    setOpenId(items[(index + dir + items.length) % items.length].id);
  };

  useEffect(() => {
    const url = new URL(window.location.href);
    if (openId) url.searchParams.set("foto", openId);
    else url.searchParams.delete("foto");
    window.history.replaceState(window.history.state, "", url.pathname + url.search);
  }, [openId]);

  const cats = ["all", ...(Object.keys(GALLERY_CATEGORY_LABEL) as GalleryCategory[])] as Filter[];

  return (
    <div>
      <div role="radiogroup" aria-label="Filter galeri" className="flex flex-wrap gap-2 border-b hairline pb-6">
        {cats.map((c) => {
          const count = c === "all" ? GALLERY.length : GALLERY.filter((g) => g.category === c).length;
          return (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={filter === c}
              onClick={() => setFilter(c)}
              className={`min-h-10 rounded-full border px-4 text-sm font-semibold transition-colors ${filter === c ? "border-ink bg-ink text-paper" : "border-ink/20 hover:bg-paper"}`}
            >
              {c === "all" ? "Semua" : GALLERY_CATEGORY_LABEL[c]} <span className="ml-1 opacity-60">{count}</span>
            </button>
          );
        })}
      </div>
      <ul className="mt-8 columns-1 gap-5 sm:columns-2 lg:columns-3 [&>li]:mb-5 [&>li]:break-inside-avoid">
        {items.map((g) => (
          <li key={g.id}>
            <button type="button" onClick={() => setOpenId(g.id)} className="group block w-full text-left" aria-label={`Buka foto: ${g.title}`}>
              <Figure asset={g.image} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
              <span className="mt-3 block text-sm font-semibold">{g.title}</span>
              <span className="block text-xs text-slate">{GALLERY_CATEGORY_LABEL[g.category]}</span>
            </button>
          </li>
        ))}
      </ul>

      <Dialog
        open={!!current}
        onClose={() => setOpenId(null)}
        label={current ? `Foto: ${current.title}` : "Foto"}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        {current && (
          <div className="flex flex-col gap-4 pt-12">
            <div className="relative w-full overflow-hidden rounded-[2px] bg-ink-soft" style={{ aspectRatio: `${current.image.width} / ${current.image.height}`, maxHeight: "74vh" }}>
              <Image src={current.image.src} alt={current.image.alt} fill sizes="100vw" loading="eager" className="object-contain" />
              <button type="button" onClick={() => step(-1)} aria-label="Foto sebelumnya" className="absolute left-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-paper/90 text-ink hover:bg-paper">
                <ChevronLeft className="h-5 w-5" aria-hidden />
              </button>
              <button type="button" onClick={() => step(1)} aria-label="Foto berikutnya" className="absolute right-2 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-paper/90 text-ink hover:bg-paper">
                <ChevronRight className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <div className="grid gap-3 text-paper sm:grid-cols-[1fr_auto]">
              <div>
                <p className="display text-2xl">{current.title}</p>
                <p className="mt-1 text-sm text-paper/75">{current.caption}</p>
                <p className="mt-2 text-xs text-paper/55">Sumber: {current.image.source}. Lisensi: {current.image.license}.</p>
              </div>
              <div className="flex items-start gap-3 sm:flex-col sm:items-end">
                <StatusChip status={current.image.status} tone="dark" />
                <span className="text-xs text-paper/60 tabular">{index + 1} / {items.length}</span>
              </div>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
