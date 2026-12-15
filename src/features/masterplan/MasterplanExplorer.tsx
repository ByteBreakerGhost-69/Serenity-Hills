"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Box, Map as MapIcon, Pause, Play, Plane, RotateCcw, RotateCw, Square, X, ZoomIn, ZoomOut } from "lucide-react";
import {
  AMENITIES,
  AMENITY_CATEGORY_LABEL,
  DISTRICTS,
  DISTRICT_CATEGORY_META,
  PLAN_VIEWBOX,
  getAmenity,
  getDistrict,
  polygonCentroid,
} from "@/content/estate";
import { RESIDENCES } from "@/content/residences";
import type { DistrictCategory } from "@/content/types";
import { usePanZoom } from "@/lib/usePanZoom";
import { formatMeasurement } from "@/lib/format";
import { StatusChip } from "@/components/ui/StatusChip";
import { IconButton, ZoomControls } from "@/components/ui/ZoomControls";
import { LIGHTING_LABEL, resolveQuality, type LightingPreset } from "@/features/scene/quality";
import { SceneErrorBoundary, SceneStatus, useInView, useWebGLSupport } from "@/features/scene/SceneShell";
import { DEFAULT_LAYERS, MasterplanSvg, type MasterplanLayers } from "./MasterplanSvg";
import type { EstateCameraApi } from "./EstateCanvas";

const EstateCanvas = dynamic(() => import("./EstateCanvas"), {
  ssr: false,
  loading: () => <SceneStatus kind="loading" title="Memuat kawasan 3D…" message="Masterplan 2D dan daftar distrik tetap dapat digunakan." />,
});

const LAYER_LABEL: Record<keyof MasterplanLayers, string> = {
  districts: "Distrik",
  roads: "Jalan",
  water: "Air",
  amenities: "Fasilitas",
};

export function MasterplanExplorer({ initialDistrict, initialMode }: { initialDistrict?: string | null; initialMode?: string | null }) {
  const reducedMotion = !!useReducedMotion();
  const [selectedId, setSelectedId] = useState<string | null>(getDistrict(initialDistrict)?.id ?? null);
  const [touring, setTouring] = useState(false);
  const [tourDistrict, setTourDistrict] = useState<string | null>(null);
  const tourDistrictData = touring ? getDistrict(tourDistrict) : undefined;
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [layers, setLayers] = useState<MasterplanLayers>(DEFAULT_LAYERS);
  const [category, setCategory] = useState<DistrictCategory | null>(null);
  const [mode, setMode] = useState<"2d" | "3d">(initialMode === "3d" ? "3d" : "2d");
  const [lighting, setLighting] = useState<LightingPreset>("afternoon");
  const [ambient, setAmbient] = useState(true);
  const [ready, setReady] = useState(false);
  const [lost, setLost] = useState(false);
  const [canvasKey, setCanvasKey] = useState(0);
  const [wheelActive, setWheelActive] = useState(false);
  const webgl = useWebGLSupport();
  const pzRef = useRef<HTMLDivElement>(null);
  const pz = usePanZoom(pzRef, { maxK: 5 });
  const { ref: stageRef, inView } = useInView<HTMLDivElement>();
  const cameraApi = useRef<EstateCameraApi | null>(null);
  const panelHeading = useRef<HTMLHeadingElement>(null);

  const selected = getDistrict(selectedId);

  const select = useCallback(
    (id: string | null) => {
      cameraApi.current?.stopTour();
      setSelectedId(id);
      const d = getDistrict(id);
      if (d && mode === "2d") {
        const [cx, cy] = polygonCentroid(d.polygon);
        pz.focusOn(cx / PLAN_VIEWBOX.width, cy / PLAN_VIEWBOX.height, 1.6);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mode],
  );

  // URL yang dapat dibagikan: ?distrik=slug&mode=3d
  useEffect(() => {
    const p = new URLSearchParams();
    if (selected) p.set("distrik", selected.slug);
    if (mode === "3d") p.set("mode", "3d");
    const q = p.toString();
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${q ? `?${q}` : ""}`);
  }, [selected, mode]);

  // Escape menutup panel detail.
  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("[role=dialog]")) setSelectedId(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selectedId]);

  const categories = useMemo(() => Array.from(new Set(DISTRICTS.map((d) => d.category))), []);
  const visibleDistricts = DISTRICTS.filter((d) => !category || d.category === category);
  const linkedResidences = selected ? RESIDENCES.filter((r) => selected.linkedResidenceIds.includes(r.id)) : [];
  const linkedAmenities = selected ? selected.linkedAmenityIds.map(getAmenity).filter(Boolean) : [];
  const ambientOn = ambient && !reducedMotion;

  const resetView = () => {
    cameraApi.current?.stopTour();
    setSelectedId(null);
    pz.reset();
    cameraApi.current?.overview();
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
      <p className="sr-only" aria-live="polite">
        {selected ? `${selected.name} dipilih.` : "Tidak ada distrik dipilih."}
      </p>

      <div className="flex flex-col gap-4">
        {/* Toolbar atas */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="radiogroup" aria-label="Mode masterplan" className="inline-flex rounded-[2px] border border-ink/15 bg-paper p-1">
            {(
              [
                ["2d", "Denah 2D", MapIcon],
                ["3d", "Kawasan 3D", Box],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={mode === id}
                disabled={id === "3d" && webgl === false}
                onClick={() => setMode(id)}
                className={`inline-flex min-h-10 items-center gap-2 rounded-[2px] px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                  mode === id ? "bg-ink text-paper" : "text-ink/70 hover:text-ink"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden /> {label}
              </button>
            ))}
          </div>
          <fieldset className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <legend className="sr-only">Layer peta</legend>
            {(Object.keys(LAYER_LABEL) as (keyof MasterplanLayers)[]).map((k) => (
              <label key={k} className="inline-flex min-h-10 cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={layers[k]}
                  onChange={() => setLayers((l) => ({ ...l, [k]: !l[k] }))}
                  className="h-4 w-4 accent-[var(--color-forest)]"
                />
                {LAYER_LABEL[k]}
              </label>
            ))}
          </fieldset>
        </div>

        {/* Panggung peta */}
        <div
          ref={stageRef}
          data-lenis-prevent={wheelActive ? "" : undefined}
          className="relative aspect-[4/3] w-full overflow-hidden rounded-[2px] border hairline bg-paper max-sm:aspect-[4/5]"
          onPointerDown={() => setWheelActive(true)}
          onPointerLeave={() => setWheelActive(false)}
        >
          {mode === "2d" || webgl === false ? (
            <>
              <div
                ref={pzRef}
                {...pz.handlers}
                tabIndex={0}
                aria-label="Kanvas masterplan. Seret untuk menggeser, plus/minus untuk zoom. Gunakan daftar distrik untuk memilih dengan keyboard."
                className="absolute inset-0 touch-none overflow-hidden"
              >
                <div className="absolute inset-0 flex items-center" style={pz.style}>
                  <MasterplanSvg
                    layers={layers}
                    selectedId={selectedId}
                    hoveredId={hoveredId}
                    onSelect={(id) => select(id)}
                    onHover={setHoveredId}
                    highlightCategory={category}
                  />
                </div>
                {pz.hint && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-ink/40 text-sm font-semibold text-paper">
                    Klik peta dulu atau tahan Ctrl untuk zoom dengan scroll
                  </div>
                )}
              </div>
              <ZoomControls className="absolute right-3 top-3" onZoomIn={pz.zoomIn} onZoomOut={pz.zoomOut} onReset={resetView} />
              {hoveredId && hoveredId !== selectedId && (
                <div className="pointer-events-none absolute left-3 top-3 rounded-[2px] bg-ink px-3 py-2 text-sm text-paper shadow">
                  {getDistrict(hoveredId)?.name} <span className="text-paper/60">— klik untuk detail</span>
                </div>
              )}
            </>
          ) : (
            <>
              {lost ? (
                <SceneStatus
                  kind="error"
                  title="Visualisasi 3D terhenti"
                  message="Konteks grafis hilang. Masterplan 2D tetap tersedia."
                  onRetry={() => {
                    setLost(false);
                    setReady(false);
                    setCanvasKey((k) => k + 1);
                  }}
                />
              ) : (
                <SceneErrorBoundary
                  fallback={(reset) => (
                    <SceneStatus
                      kind="error"
                      title="Kawasan 3D gagal dimuat"
                      message="Gunakan masterplan 2D atau coba lagi."
                      onRetry={() => {
                        reset();
                        setCanvasKey((k) => k + 1);
                      }}
                    />
                  )}
                >
                  {!ready && <SceneStatus kind="loading" title="Memuat kawasan 3D…" />}
                  <EstateCanvas
                    key={canvasKey}
                    className="absolute inset-0"
                    selectedId={selectedId}
                    hoveredId={hoveredId}
                    onSelect={(id) => select(id)}
                    onHover={setHoveredId}
                    layers={layers}
                    lighting={lighting}
                    quality={resolveQuality("auto")}
                    reducedMotion={reducedMotion}
                    ambient={ambientOn}
                    inView={inView}
                    onReady={() => setReady(true)}
                    onContextLost={() => setLost(true)}
                    apiRef={cameraApi}
                    wheelActive={wheelActive}
                  />
                </SceneErrorBoundary>
              )}
              {/* Label distrik yang sedang dilewati tur (diumumkan ke pembaca layar). */}
              <div aria-live="polite" className="pointer-events-none absolute left-4 top-16 z-20 md:left-6">
                <AnimatePresence mode="wait">
                  {tourDistrictData && (
                    <motion.div
                      key={tourDistrictData.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      className="rounded-[2px] bg-ink/80 px-4 py-3 text-paper backdrop-blur-sm"
                    >
                      <p className="eyebrow measure text-limestone">{DISTRICT_CATEGORY_META[tourDistrictData.category].label}</p>
                      <p className="display mt-1 text-2xl">{tourDistrictData.name}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <div className="absolute inset-x-0 bottom-0 z-20 p-3">
                <div role="toolbar" aria-label="Kontrol kamera kawasan" className="mx-auto flex w-fit max-w-full items-center gap-1 overflow-x-auto rounded-[2px] bg-paper/95 p-1 shadow-sm">
                  {!reducedMotion && (
                    <IconButton
                      label={touring ? "Hentikan tur kawasan" : "Tur terbang mengelilingi distrik"}
                      pressed={touring}
                      onClick={() => {
                        if (touring) {
                          cameraApi.current?.stopTour();
                          return;
                        }
                        setTouring(true);
                        cameraApi.current?.startTour(setTourDistrict, () => {
                          setTouring(false);
                          setTourDistrict(null);
                        });
                      }}
                    >
                      {touring ? <Square className="h-4 w-4" aria-hidden /> : <Plane className="h-4 w-4" aria-hidden />}
                      <span>{touring ? "Berhenti" : "Tur"}</span>
                    </IconButton>
                  )}
                  <IconButton label="Putar ke kiri" onClick={() => cameraApi.current?.rotate(-1)}>
                    <RotateCcw className="h-4 w-4" aria-hidden />
                  </IconButton>
                  <IconButton label="Putar ke kanan" onClick={() => cameraApi.current?.rotate(1)}>
                    <RotateCw className="h-4 w-4" aria-hidden />
                  </IconButton>
                  <IconButton label="Perbesar" onClick={() => cameraApi.current?.zoom(1)}>
                    <ZoomIn className="h-4 w-4" aria-hidden />
                  </IconButton>
                  <IconButton label="Perkecil" onClick={() => cameraApi.current?.zoom(-1)}>
                    <ZoomOut className="h-4 w-4" aria-hidden />
                  </IconButton>
                  <span className="mx-1 h-6 w-px bg-ink/15" aria-hidden />
                  {(Object.keys(LIGHTING_LABEL) as LightingPreset[]).map((l) => (
                    <IconButton key={l} label={`Cahaya ${LIGHTING_LABEL[l]}`} pressed={lighting === l} onClick={() => setLighting(l)}>
                      {LIGHTING_LABEL[l]}
                    </IconButton>
                  ))}
                  <IconButton
                    label={ambientOn ? "Jeda animasi lingkungan" : "Putar animasi lingkungan"}
                    pressed={!ambientOn}
                    disabled={reducedMotion}
                    onClick={() => setAmbient((a) => !a)}
                  >
                    {ambientOn ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
                  </IconButton>
                  <span className="mx-1 h-6 w-px bg-ink/15" aria-hidden />
                  <IconButton label="Kembali ke tampilan kawasan" onClick={resetView}>
                    <span>Reset</span>
                  </IconButton>
                </div>
              </div>
            </>
          )}
          <div className="pointer-events-none absolute bottom-3 left-3 z-10 max-sm:bottom-auto max-sm:top-3" style={mode === "3d" ? { bottom: "4.25rem" } : undefined}>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/75 px-3 py-1 text-xs font-semibold text-paper">
              <span aria-hidden>◐</span> Konsep · tidak berskala
            </span>
          </div>
        </div>

        {/* Legenda */}
        <div className="grid gap-4 rounded-[2px] border hairline bg-paper p-4 sm:grid-cols-[1fr_auto]">
          <div>
            <p className="eyebrow mb-3 text-bronze-text">Legenda · filter kategori</p>
            <ul className="flex flex-wrap gap-2">
              <li>
                <button
                  type="button"
                  aria-pressed={category === null}
                  onClick={() => setCategory(null)}
                  className={`min-h-9 rounded-full border px-3 text-xs font-semibold ${category === null ? "border-ink bg-ink text-paper" : "border-ink/20 hover:bg-limestone-soft"}`}
                >
                  Semua
                </button>
              </li>
              {categories.map((c) => {
                const meta = DISTRICT_CATEGORY_META[c];
                const on = category === c;
                return (
                  <li key={c}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => setCategory(on ? null : c)}
                      className={`inline-flex min-h-9 items-center gap-2 rounded-full border px-3 text-xs font-semibold ${on ? "border-ink bg-ink text-paper" : "border-ink/20 hover:bg-limestone-soft"}`}
                    >
                      <span className="h-3 w-3 rounded-full border" style={{ background: meta.fill, borderColor: meta.stroke }} aria-hidden />
                      {meta.label}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
          <ul className="flex flex-col justify-center gap-2 text-xs text-ink/75 sm:border-l sm:pl-4 hairline">
            <li className="flex items-center gap-2">
              <span className="h-1.5 w-6 rounded bg-[#FBFAF7] ring-1 ring-[#A79F8F]" aria-hidden /> Jalan utama / lingkungan
            </li>
            <li className="flex items-center gap-2">
              <span className="h-3 w-6 rounded bg-[#8FBFC7]" aria-hidden /> Badan air
            </li>
            <li className="flex items-center gap-2">
              <span className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full border border-ink bg-paper" aria-hidden>
                <span className="h-1.5 w-1.5 rounded-full bg-bronze" />
              </span>
              Fasilitas (konsep)
            </li>
            <li className="flex items-center gap-2">
              <span className="h-3 w-6 border border-dashed border-forest" aria-hidden /> Batas kawasan ilustratif
            </li>
          </ul>
        </div>
      </div>

      {/* Panel samping */}
      <aside aria-label="Detail distrik" className="flex flex-col gap-6 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
        <AnimatePresence mode="wait" initial={false}>
          {selected ? (
            <motion.article
              key={selected.id}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-[2px] border hairline bg-paper p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="eyebrow text-bronze-text">{DISTRICT_CATEGORY_META[selected.category].label}</p>
                  <h2 ref={panelHeading} className="display mt-2 text-4xl">
                    {selected.name}
                  </h2>
                </div>
                <button type="button" onClick={() => setSelectedId(null)} aria-label="Tutup detail distrik" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] hover:bg-limestone-soft">
                  <X className="h-5 w-5" aria-hidden />
                </button>
              </div>
              <div className="mt-3">
                <StatusChip status={selected.status} />
              </div>
              <p className="mt-4 text-sm leading-relaxed text-ink/80">{selected.longDescription}</p>
              {(selected.landArea || selected.unitEstimate) && (
                <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-[2px] border hairline bg-line">
                  {selected.landArea && (
                    <div className="bg-ivory p-3">
                      <dt className="text-xs text-slate">Lahan indikatif</dt>
                      <dd className="display mt-1 text-2xl tabular">{formatMeasurement(selected.landArea)}</dd>
                    </div>
                  )}
                  {selected.unitEstimate && (
                    <div className="bg-ivory p-3">
                      <dt className="text-xs text-slate">Unit indikatif</dt>
                      <dd className="display mt-1 text-2xl tabular">{formatMeasurement(selected.unitEstimate)}</dd>
                    </div>
                  )}
                </dl>
              )}
              <p className="mt-2 text-[0.72rem] text-slate">Angka dari studi konsep awal — bukan data survei atau komitmen pengembangan.</p>

              {linkedAmenities.length > 0 && (
                <div className="mt-5">
                  <p className="eyebrow mb-2 text-slate">Fasilitas terkait</p>
                  <ul className="space-y-1.5 text-sm">
                    {linkedAmenities.map((a) => (
                      <li key={a!.id} className="flex items-center justify-between gap-2">
                        <span>{a!.name}</span>
                        <span className="text-[0.7rem] text-slate">{AMENITY_CATEGORY_LABEL[a!.category]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-6 flex flex-col gap-2">
                {linkedResidences.map((r) => (
                  <Link key={r.id} href={`/residences/${r.slug}`} className="group inline-flex min-h-11 items-center justify-between rounded-[2px] bg-forest px-4 text-sm font-semibold text-paper hover:bg-forest-deep">
                    Lihat {r.name}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
                  </Link>
                ))}
                <Link href={`/estate/districts/${selected.slug}`} className="group inline-flex min-h-11 items-center justify-between rounded-[2px] border border-ink/25 px-4 text-sm font-semibold hover:bg-limestone-soft">
                  Halaman distrik
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </Link>
              </div>
            </motion.article>
          ) : (
            <motion.div key="overview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="rounded-[2px] border border-dashed border-ink/25 p-6">
              <p className="display text-3xl">Pilih sebuah distrik</p>
              <p className="mt-2 text-sm leading-relaxed text-ink/75">
                Klik area pada peta atau gunakan daftar di bawah. Panel ini akan menampilkan karakter distrik, fasilitas terkait,
                dan jalan menuju hunian.
              </p>
              <p className="mt-4 text-xs text-slate">{AMENITIES.length} titik fasilitas konsep · {DISTRICTS.length} distrik</p>
            </motion.div>
          )}
        </AnimatePresence>

        <nav aria-label="Daftar distrik">
          <p className="eyebrow mb-2 text-bronze-text">Daftar distrik {category && `· ${DISTRICT_CATEGORY_META[category].label}`}</p>
          <ul className="overflow-hidden rounded-[2px] border hairline bg-line [&>li+li]:border-t [&>li+li]:border-line">
            {visibleDistricts.map((d) => {
              const on = d.id === selectedId;
              return (
                <li key={d.id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => select(on ? null : d.id)}
                    onPointerEnter={() => setHoveredId(d.id)}
                    onPointerLeave={() => setHoveredId(null)}
                    className={`flex min-h-12 w-full items-center gap-3 px-4 py-2 text-left text-sm transition-colors ${on ? "bg-ink text-paper" : "bg-paper hover:bg-limestone-soft"}`}
                  >
                    <span className="h-3 w-3 shrink-0 rounded-full border" style={{ background: DISTRICT_CATEGORY_META[d.category].fill, borderColor: DISTRICT_CATEGORY_META[d.category].stroke }} aria-hidden />
                    <span className="flex-1 font-medium">{d.name}</span>
                    {d.landArea && <span className={`text-xs tabular ${on ? "text-limestone" : "text-slate"}`}>{formatMeasurement(d.landArea)}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </div>
  );
}
