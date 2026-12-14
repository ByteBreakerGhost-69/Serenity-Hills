"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Box } from "lucide-react";
import { RESIDENCES, RESIDENCE_CATEGORY_META, filterResidences } from "@/content/residences";
import { getDistrict } from "@/content/estate";
import type { ResidenceCategory } from "@/content/types";
import { Figure } from "@/components/ui/Figure";
import { StatusChip } from "@/components/ui/StatusChip";

type Filter = ResidenceCategory | "all";

export function ResidenceCatalog({ initialCategory = "all" }: { initialCategory?: Filter }) {
  const [category, setCategory] = useState<Filter>(initialCategory);
  const [explorerOnly, setExplorerOnly] = useState(false);
  const list = filterResidences(RESIDENCES, { category, explorerOnly });
  const tabs: { id: Filter; label: string }[] = [
    { id: "all", label: "Semua" },
    ...(Object.keys(RESIDENCE_CATEGORY_META) as ResidenceCategory[]).map((c) => ({ id: c, label: RESIDENCE_CATEGORY_META[c].label })),
  ];

  return (
    <div>
      <div className="flex flex-col gap-4 border-b hairline pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div role="radiogroup" aria-label="Filter kategori hunian" className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={category === t.id}
              onClick={() => setCategory(t.id)}
              className={`min-h-10 rounded-full border px-4 text-sm font-semibold transition-colors ${category === t.id ? "border-ink bg-ink text-paper" : "border-ink/20 hover:bg-paper"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" checked={explorerOnly} onChange={(e) => setExplorerOnly(e.target.checked)} className="h-4 w-4 accent-[var(--color-forest)]" />
          Hanya dengan eksplorasi 3D & denah
        </label>
      </div>
      <p className="mt-4 text-sm text-slate" aria-live="polite">{list.length} tipe hunian ditampilkan</p>
      {list.length === 0 ? (
        <div className="mt-8 rounded-[2px] border border-dashed border-ink/25 p-10 text-center">
          <p className="display text-3xl">Tidak ada hunian yang cocok</p>
          <p className="mt-2 text-sm text-ink/70">Saat ini hanya Private Villa yang memiliki model 3D dan denah.</p>
          <button type="button" onClick={() => { setCategory("all"); setExplorerOnly(false); }} className="mt-5 min-h-10 rounded-[2px] border border-ink/30 px-4 text-sm font-semibold hover:bg-paper">
            Hapus filter
          </button>
        </div>
      ) : (
        <ul className="mt-8 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {list.map((r) => (
            <li key={r.id}>
              <Link href={`/residences/${r.slug}`} className="group block">
                <Figure asset={r.poster} ratio="4 / 3" showStatus={false} sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" />
                <div className="mt-5 flex items-center justify-between gap-3">
                  <p className="eyebrow text-bronze-text">{RESIDENCE_CATEGORY_META[r.category].label} · {getDistrict(r.districtId)?.name}</p>
                  <StatusChip status={r.status} />
                </div>
                <h2 className="display mt-3 flex items-center justify-between text-4xl">
                  {r.name}
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden />
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink/70">{r.summary}</p>
                {r.hasExplorer && (
                  <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-forest"><Box className="h-3.5 w-3.5" aria-hidden /> Model 3D & denah interaktif</p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
