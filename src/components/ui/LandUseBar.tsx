import { DISTRICT_CATEGORY_META, LAND_USE_SUMMARY } from "@/content/estate";

/** Komposisi tata guna lahan dari studi konsep (total ±120 ha). */
export function LandUseBar({ tone = "light" }: { tone?: "light" | "dark" }) {
  const total = LAND_USE_SUMMARY.reduce((s, l) => s + l.ha, 0);
  // Satu aksen: ruang hijau & air (inti gagasan kawasan). Kategori lain bertingkat netral dari besar ke kecil.
  const base = tone === "dark" ? "251 250 247" : "16 27 43";
  const STEP: Record<string, number> = { villa: 0.5, townhouse: 0.38, apartment: 0.28, infra: 0.2 };
  const color = (c: string) => (c === "green" ? DISTRICT_CATEGORY_META.green.fill : `rgb(${base} / ${STEP[c] ?? 0.13})`);
  return (
    <figure>
      <figcaption className={`mb-4 flex flex-wrap items-baseline justify-between gap-2 ${tone === "dark" ? "text-paper/80" : "text-ink/80"}`}>
        <span className="eyebrow">Komposisi lahan indikatif</span>
        <span className="text-xs opacity-70">Total ±{total} ha · studi konsep, bukan data final</span>
      </figcaption>
      <div className="flex h-4 w-full overflow-hidden rounded-[2px]" aria-hidden>
        {LAND_USE_SUMMARY.map((l) => (
          <div key={l.id} style={{ width: `${(l.ha / total) * 100}%`, background: color(l.category) }} className={`h-full border-r last:border-r-0 ${tone === "dark" ? "border-ink" : "border-ivory"}`} title={`${l.label}: ±${l.ha} ha`} />
        ))}
      </div>
      <ul className={`mt-5 grid grid-cols-2 gap-x-6 gap-y-2 text-xs sm:grid-cols-3 lg:grid-cols-6 ${tone === "dark" ? "text-paper/75" : "text-ink/75"}`}>
        {LAND_USE_SUMMARY.map((l) => (
          <li key={l.id} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: color(l.category) }} aria-hidden />
            <span className="flex-1">{l.label}</span>
            <span className="tabular opacity-80">±{l.ha} ha</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
