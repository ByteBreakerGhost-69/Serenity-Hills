import type { FloorId, Room } from "@/content/types";
import { PLOT, VILLA_ROOMS, VILLA_STAIRS } from "@/content/villa";

const FILL: Record<Room["kind"], string> = {
  living: "#EFE6D6",
  bedroom: "#E7DCC9",
  bath: "#DCE3E5",
  service: "#E6E1D7",
  outdoor: "#DCD3C0",
  circulation: "#EEE8DC",
  void: "transparent",
  water: "#9CC4CB",
};

export function wrapLabel(name: string, maxChars: number): string[] {
  const words = name.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > maxChars && cur) {
      lines.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  return lines;
}

/**
 * Denah 2D konseptual dibangun dari data ruang yang sama dengan model 3D.
 * Dalam meter konseptual: viewBox mencakup kavling 30 × 40 m + margin.
 */
export function FloorPlanSvg({
  floor,
  selectedRoomId,
  hoveredRoomId,
  onSelect,
  onHover,
  interactive = true,
  title,
}: {
  floor: FloorId;
  selectedRoomId: string | null;
  hoveredRoomId?: string | null;
  onSelect?: (id: string) => void;
  onHover?: (id: string | null) => void;
  interactive?: boolean;
  title: string;
}) {
  const rooms = VILLA_ROOMS.filter((r) => r.floor === floor || (floor === "FF" && r.id === "GF-POOL"));
  const ghost = floor === "FF" ? VILLA_ROOMS.filter((r) => r.floor === "GF" && r.enclosed) : [];
  const stairs = VILLA_STAIRS.filter((s) => s.floor === floor);

  return (
    <svg viewBox="-2 -2.5 34 45" className="h-full w-full select-none" role="group" aria-label={title}>
      <title>{title}</title>
      <defs>
        <pattern id={`hatch-${floor}`} width="0.6" height="0.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="0.6" stroke="#A68A62" strokeWidth="0.08" />
        </pattern>
        <pattern id={`lawn-${floor}`} width="1.2" height="1.2" patternUnits="userSpaceOnUse">
          <circle cx="0.6" cy="0.6" r="0.06" fill="#29463D" opacity="0.25" />
        </pattern>
      </defs>

      {/* Kavling */}
      <rect x="0" y="0" width={PLOT.widthM} height={PLOT.depthM} fill="#E3E6D6" />
      <rect x="0" y="0" width={PLOT.widthM} height={PLOT.depthM} fill={`url(#lawn-${floor})`} />
      <rect x="0" y="0" width={PLOT.widthM} height={PLOT.depthM} fill="none" stroke="#29463D" strokeWidth="0.12" strokeDasharray="0.8 0.4" />
      {/* Jalan masuk melingkar (lantai 1) */}
      {floor === "GF" && (
        <path d="M8.7 40 A 6.6 6.6 0 0 1 21.9 40 L18.5 40 A 3.2 3.2 0 0 0 12.1 40 Z" fill="#D2CABB" stroke="#A39886" strokeWidth="0.06" />
      )}

      {/* Bayangan lantai 1 di bawah denah lantai 2 */}
      {ghost.map((r) => (
        <rect key={`g-${r.id}`} x={r.rect.x} y={r.rect.z} width={r.rect.w} height={r.rect.d} fill="none" stroke="#66717C" strokeWidth="0.05" strokeDasharray="0.3 0.25" opacity="0.5" />
      ))}

      {rooms.map((r) => {
        const selected = r.id === selectedRoomId;
        const hovered = r.id === hoveredRoomId;
        const isOtherFloor = r.floor !== floor;
        const clickable = interactive && !isOtherFloor;
        const maxChars = Math.max(6, Math.floor(r.rect.w / 0.42));
        const lines = wrapLabel(r.name, maxChars);
        const fontSize = Math.min(0.78, Math.max(0.5, r.rect.w / (Math.max(...lines.map((l) => l.length)) * 0.62)));
        const cx = r.rect.x + r.rect.w / 2;
        const cy = r.rect.z + r.rect.d / 2;
        return (
          <g
            key={r.id}
            data-room-id={r.id}
            role={clickable ? "button" : undefined}
            tabIndex={clickable ? 0 : undefined}
            aria-pressed={clickable ? selected : undefined}
            aria-label={clickable ? `${r.name}${selected ? " (dipilih)" : ""}` : undefined}
            onClick={clickable ? () => onSelect?.(r.id) : undefined}
            onKeyDown={
              clickable
                ? (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelect?.(r.id);
                    }
                  }
                : undefined
            }
            onPointerEnter={clickable ? () => onHover?.(r.id) : undefined}
            onPointerLeave={clickable ? () => onHover?.(null) : undefined}
            className={clickable ? "cursor-pointer outline-none [&:focus-visible>rect:first-child]:stroke-[#A68A62] [&:focus-visible>rect:first-child]:[stroke-width:0.3]" : undefined}
            opacity={isOtherFloor ? 0.45 : 1}
          >
            <rect
              x={r.rect.x}
              y={r.rect.z}
              width={r.rect.w}
              height={r.rect.d}
              fill={selected ? "#A68A62" : hovered ? "#F7EFE0" : FILL[r.kind]}
              stroke={selected ? "#5E4B2F" : r.enclosed ? "#101B2B" : "#66717C"}
              strokeWidth={selected ? 0.22 : r.enclosed ? 0.16 : 0.08}
              strokeDasharray={r.enclosed ? undefined : "0.5 0.3"}
              style={{ transition: "fill 180ms ease" }}
            />
            {r.kind === "void" && (
              <>
                <rect x={r.rect.x} y={r.rect.z} width={r.rect.w} height={r.rect.d} fill={`url(#hatch-${floor})`} opacity={selected ? 0.4 : 0.6} />
                <path
                  d={`M${r.rect.x} ${r.rect.z} L${r.rect.x + r.rect.w} ${r.rect.z + r.rect.d} M${r.rect.x + r.rect.w} ${r.rect.z} L${r.rect.x} ${r.rect.z + r.rect.d}`}
                  stroke="#66717C"
                  strokeWidth="0.05"
                />
              </>
            )}
            <text
              x={cx}
              y={cy - ((lines.length - 1) * fontSize * 1.15) / 2}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize={fontSize}
              fontWeight={selected ? 700 : 600}
              fill={selected ? "#FBFAF7" : "#101B2B"}
              style={{ fontFamily: "var(--font-sans)", pointerEvents: "none" }}
            >
              {lines.map((l, i) => (
                <tspan key={i} x={cx} dy={i === 0 ? 0 : fontSize * 1.15}>
                  {l}
                </tspan>
              ))}
            </text>
          </g>
        );
      })}

      {/* Tangga (tergambar, tidak berlabel) */}
      {stairs.map((s) => (
        <g key={s.id} aria-hidden>
          <rect x={s.rect.x} y={s.rect.z} width={s.rect.w} height={s.rect.d} fill="#F4EEE3" stroke="#101B2B" strokeWidth="0.08" />
          {Array.from({ length: 9 }).map((_, i) => (
            <line
              key={i}
              x1={s.rect.x}
              x2={s.rect.x + s.rect.w}
              y1={s.rect.z + ((i + 1) * s.rect.d) / 10}
              y2={s.rect.z + ((i + 1) * s.rect.d) / 10}
              stroke="#101B2B"
              strokeWidth="0.04"
            />
          ))}
        </g>
      ))}

      {/* Penunjuk utara (mengikuti panah N pada blueprint: atas gambar) */}
      <g transform="translate(30.4 -1.2)" aria-hidden>
        <circle r="0.9" fill="#FBFAF7" stroke="#101B2B" strokeWidth="0.06" />
        <path d="M0 -0.7 L0.35 0.45 L0 0.2 L-0.35 0.45 Z" fill="#101B2B" />
        <text y="-1.15" textAnchor="middle" fontSize="0.6" fontWeight="700" fill="#101B2B">U</text>
      </g>
      <text x="0" y="-0.8" fontSize="0.62" fill="#66717C" style={{ fontFamily: "var(--font-sans)" }}>
        Kavling 30 × 40 m · posisi ruang perkiraan · tidak berskala
      </text>
      <text x="15" y="42.2" fontSize="0.62" textAnchor="middle" fill="#66717C" style={{ fontFamily: "var(--font-sans)" }}>
        ↓ Jalan masuk (depan)
      </text>
    </svg>
  );
}
