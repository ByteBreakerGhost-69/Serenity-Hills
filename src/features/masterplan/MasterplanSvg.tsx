import {
  AMENITIES,
  DISTRICTS,
  DISTRICT_CATEGORY_META,
  PLAN_VIEWBOX,
  ROADS,
  SITE_BOUNDARY,
  WATER,
  polygonToPath,
} from "@/content/estate";

export interface MasterplanLayers {
  districts: boolean;
  roads: boolean;
  water: boolean;
  amenities: boolean;
}

export const DEFAULT_LAYERS: MasterplanLayers = { districts: true, roads: true, water: true, amenities: true };

/** Masterplan ilustratif. Seluruh geometri berasal dari src/content/estate.ts (grid lokal, tidak berskala). */
export function MasterplanSvg({
  layers,
  selectedId,
  hoveredId,
  onSelect,
  onHover,
  highlightCategory,
}: {
  layers: MasterplanLayers;
  selectedId: string | null;
  hoveredId: string | null;
  onSelect: (id: string) => void;
  onHover: (id: string | null) => void;
  highlightCategory?: string | null;
}) {
  return (
    <svg viewBox={`0 0 ${PLAN_VIEWBOX.width} ${PLAN_VIEWBOX.height}`} className="h-full w-full select-none" role="group" aria-label="Masterplan konseptual Serenity Hills">
      <defs>
        <pattern id="mp-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0 L0 0 0 40" fill="none" stroke="#101B2B" strokeOpacity="0.05" strokeWidth="1" />
        </pattern>
        <pattern id="mp-dots" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="7" cy="7" r="1.3" fill="#29463D" opacity="0.22" />
        </pattern>
        <filter id="mp-shadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="3" stdDeviation="4" floodColor="#101B2B" floodOpacity="0.25" />
        </filter>
      </defs>

      <rect width={PLAN_VIEWBOX.width} height={PLAN_VIEWBOX.height} fill="#ECE8DD" />
      <rect width={PLAN_VIEWBOX.width} height={PLAN_VIEWBOX.height} fill="url(#mp-grid)" />

      {/* Batas kawasan & lanskap dasar */}
      <path d={polygonToPath(SITE_BOUNDARY)} fill="#CFD6C0" stroke="#29463D" strokeWidth="2" strokeDasharray="10 6" />
      <path d={polygonToPath(SITE_BOUNDARY)} fill="url(#mp-dots)" />

      {/* Distrik */}
      {layers.districts &&
        DISTRICTS.map((d) => {
          const meta = DISTRICT_CATEGORY_META[d.category];
          const selected = d.id === selectedId;
          const hovered = d.id === hoveredId;
          const dimmed = (highlightCategory && d.category !== highlightCategory) || (selectedId && !selected);
          return (
            <path
              key={d.id}
              d={polygonToPath(d.polygon)}
              fill={meta.fill}
              fillOpacity={dimmed ? 0.45 : 0.92}
              stroke={selected ? "#101B2B" : meta.stroke}
              strokeWidth={selected ? 4 : hovered ? 3 : 1.5}
              filter={selected ? "url(#mp-shadow)" : undefined}
              data-district={d.id}
              className="cursor-pointer transition-[fill-opacity,stroke-width] duration-200"
              onClick={() => onSelect(d.id)}
              onPointerEnter={() => onHover(d.id)}
              onPointerLeave={() => onHover(null)}
              aria-hidden
            />
          );
        })}

      {/* Air */}
      {layers.water &&
        WATER.map((w) => <path key={w.id} d={w.d} fill="#8FBFC7" stroke="#4E8A95" strokeWidth="1.5" pointerEvents="none" />)}

      {/* Jalan */}
      {layers.roads &&
        ROADS.map((r) => (
          <g key={r.id} pointerEvents="none">
            <path d={r.d} fill="none" stroke="#FBFAF7" strokeWidth={r.kind === "primary" ? 14 : 8} strokeLinecap="round" strokeLinejoin="round" />
            <path
              d={r.d}
              fill="none"
              stroke="#A79F8F"
              strokeWidth={r.kind === "primary" ? 1.2 : 0.8}
              strokeDasharray={r.kind === "primary" ? "10 10" : undefined}
              strokeLinecap="round"
            />
          </g>
        ))}

      {/* Label distrik */}
      {layers.districts &&
        DISTRICTS.map((d) => {
          const selected = d.id === selectedId;
          const [x, y] = d.labelAt;
          const big = d.landArea && d.landArea.value >= 6;
          return (
            <g key={`l-${d.id}`} pointerEvents="none" opacity={selectedId && !selected ? 0.6 : 1}>
              <text
                x={x}
                y={y}
                textAnchor="middle"
                fontSize={big ? 22 : 14}
                fontWeight={selected ? 700 : 600}
                fill="#101B2B"
                stroke="#F2EFE7"
                strokeWidth={4}
                paintOrder="stroke"
                style={{ fontFamily: big ? "var(--font-display)" : "var(--font-sans)", letterSpacing: big ? "0.02em" : 0 }}
              >
                {d.name}
              </text>
            </g>
          );
        })}

      {/* Fasilitas */}
      {layers.amenities &&
        AMENITIES.filter((a) => a.marker).map((a) => (
          <g key={a.id} transform={`translate(${a.marker![0]} ${a.marker![1]})`} pointerEvents="none">
            <circle r="7" fill="#FBFAF7" stroke="#101B2B" strokeWidth="1.5" />
            <circle r="2.6" fill="#A68A62" />
          </g>
        ))}

      {/* Penunjuk arah & catatan */}
      <g transform="translate(60 70)" pointerEvents="none">
        <circle r="24" fill="#FBFAF7" stroke="#101B2B" strokeWidth="1.5" />
        <path d="M0 -17 L8 9 L0 3 L-8 9 Z" fill="#101B2B" />
        <text y="-30" textAnchor="middle" fontSize="13" fontWeight="700" fill="#101B2B">U</text>
      </g>
      <text x="24" y="884" fontSize="13" fill="#5C6670" style={{ fontFamily: "var(--font-sans)" }}>
        Masterplan konseptual · ilustratif · tidak berskala · bukan batas kavling atau data survei
      </text>
      <g transform="translate(600 870)" pointerEvents="none">
        <text textAnchor="middle" y="-14" fontSize="12" fontWeight="700" fill="#101B2B" letterSpacing="0.12em">
          GERBANG
        </text>
      </g>
    </svg>
  );
}
