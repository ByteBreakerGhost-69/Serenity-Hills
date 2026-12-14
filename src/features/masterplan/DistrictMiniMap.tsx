import Link from "next/link";
import { DISTRICTS, DISTRICT_CATEGORY_META, PLAN_VIEWBOX, ROADS, SITE_BOUNDARY, WATER, polygonToPath } from "@/content/estate";

/** Peta kecil statis (server component) yang menyorot satu distrik. */
export function DistrictMiniMap({ districtId }: { districtId: string }) {
  return (
    <Link href={`/estate/masterplan?distrik=${districtId}`} className="block overflow-hidden rounded-[2px] border hairline bg-paper" aria-label="Buka distrik ini di masterplan interaktif">
      <svg viewBox={`0 0 ${PLAN_VIEWBOX.width} ${PLAN_VIEWBOX.height}`} className="h-auto w-full" aria-hidden>
        <rect width={PLAN_VIEWBOX.width} height={PLAN_VIEWBOX.height} fill="#ECE8DD" />
        <path d={polygonToPath(SITE_BOUNDARY)} fill="#D3D9C6" stroke="#29463D" strokeWidth="2" strokeDasharray="10 6" />
        {DISTRICTS.map((d) => (
          <path key={d.id} d={polygonToPath(d.polygon)} fill={d.id === districtId ? DISTRICT_CATEGORY_META[d.category].fill : "#E3E1D8"} stroke={d.id === districtId ? "#101B2B" : "#B7B2A6"} strokeWidth={d.id === districtId ? 5 : 1.5} />
        ))}
        {WATER.map((w) => <path key={w.id} d={w.d} fill="#A9CBD0" />)}
        {ROADS.map((r) => <path key={r.id} d={r.d} fill="none" stroke="#FBFAF7" strokeWidth={r.kind === "primary" ? 12 : 7} strokeLinecap="round" />)}
      </svg>
    </Link>
  );
}
