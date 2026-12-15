"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { useInView as useMotionInView, useReducedMotion } from "motion/react";
import {
  Box,
  Eye,
  Layers,
  Moon,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Scissors,
  Sun,
  Sunrise,
  Tag,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { BLUEPRINT_DISCREPANCIES, getRoom } from "@/content/villa";
import { Figure } from "@/components/ui/Figure";
import { IconButton } from "@/components/ui/ZoomControls";
import { ConceptNotice } from "@/components/ui/ConceptNotice";
import { RESIDENCES } from "@/content/residences";
import { LIGHTING_LABEL, QUALITY_LABEL, resolveQuality, type LightingPreset, type QualityPreset } from "@/features/scene/quality";
import { SceneErrorBoundary, SceneStatus, useInView, useWebGLSupport } from "@/features/scene/SceneShell";
import { explorerReducer, explorerSearch, initialExplorerState, type CameraPreset, type ViewMode } from "./explorer-state";
import { FloorPlanViewer } from "./FloorPlanViewer";
import { RoomDirectory, RoomPanel, selectedRoomAnnouncement } from "./RoomDirectory";
import type { CameraApi } from "./VillaCanvas";

const VillaCanvas = dynamic(() => import("./VillaCanvas"), {
  ssr: false,
  loading: () => <SceneStatus kind="loading" title="Memuat visualisasi…" message="Mengunduh modul 3D. Konten lain sudah dapat digunakan." />,
});

const VIEW_MODES: { id: ViewMode; label: string }[] = [
  { id: "whole", label: "Rumah utuh" },
  { id: "GF", label: "Lantai 1" },
  { id: "FF", label: "Lantai 2" },
];

const CAMERA_PRESETS: { id: CameraPreset; label: string }[] = [
  { id: "iso", label: "Isometrik" },
  { id: "front", label: "Depan" },
  { id: "side", label: "Samping" },
  { id: "rear", label: "Belakang" },
  { id: "top", label: "Atas" },
];

const LIGHT_ICON: Record<LightingPreset, typeof Sun> = { morning: Sunrise, afternoon: Sun, evening: Moon };

export function VillaExplorer({
  initialFloor,
  initialRoom,
  variant = "embedded",
}: {
  initialFloor?: string | null;
  initialRoom?: string | null;
  variant?: "embedded" | "full";
}) {
  const reducedMotion = !!useReducedMotion();
  const [state, dispatch] = useReducer(explorerReducer, { floor: initialFloor, room: initialRoom }, (init) =>
    initialExplorerState({ ...init, reducedMotion: false }),
  );
  const webgl = useWebGLSupport();
  const { ref: stageRef, inView } = useInView<HTMLDivElement>();
  const [ready, setReady] = useState(false);
  const [lost, setLost] = useState(false);
  const [canvasKey, setCanvasKey] = useState(0);
  const [hintOpen, setHintOpen] = useState(true);
  const [wheelActive, setWheelActive] = useState(false);
  const apiRef = useRef<CameraApi | null>(null);
  const planRef = useRef<HTMLDivElement>(null);
  const poster = RESIDENCES[0].poster;

  // Sinkronkan state yang dapat dibagikan ke URL tanpa menambah riwayat.
  useEffect(() => {
    const url = window.location.pathname + explorerSearch(state) + window.location.hash;
    window.history.replaceState(window.history.state, "", url);
  }, [state.viewMode, state.selectedRoomId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Hentikan animasi ambient jika pengguna memilih reduced motion.
  const ambient = state.ambient && !reducedMotion;

  const selectRoom = useCallback((id: string) => dispatch({ type: "selectRoom", id }), []);
  const hoverRoom = useCallback((id: string | null) => dispatch({ type: "hoverRoom", id }), []);

  // Saat penjelajah pertama kali masuk layar (tanpa ruang/lantai dari URL), lantai terurai sekali
  // supaya susunan Lantai 1 – Lantai 2 – atap langsung terbaca. Tombol "Urai" tetap mengendalikannya.
  const stageSeen = useMotionInView(stageRef, { amount: 0.6, once: true });
  useEffect(() => {
    if (!stageSeen || reducedMotion || !ready || initialFloor || initialRoom) return;
    const t = window.setTimeout(() => dispatch({ type: "setExploded", value: true }), 500);
    return () => window.clearTimeout(t);
  }, [stageSeen, reducedMotion, ready, initialFloor, initialRoom]);
  const selectedRoom = getRoom(state.selectedRoomId);
  const quality = resolveQuality(state.quality);

  const retry = () => {
    setLost(false);
    setReady(false);
    setCanvasKey((k) => k + 1);
  };

  const showPlan = () => planRef.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });

  const stageHeight = variant === "full" ? "h-[68vh] min-h-[440px] lg:h-[calc(100vh-11rem)]" : "h-[62vh] min-h-[420px] lg:h-[680px]";

  return (
    <div className="flex flex-col gap-12">
      <p className="sr-only" aria-live="polite">
        {selectedRoomAnnouncement(state.selectedRoomId)}
      </p>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        {/* ─────────── Panggung 3D ─────────── */}
        <div
          ref={stageRef}
          data-lenis-prevent={wheelActive ? "" : undefined}
          className={`relative overflow-hidden rounded-[2px] bg-ink ${stageHeight}`}
          onPointerDown={() => setWheelActive(true)}
          onPointerLeave={() => setWheelActive(false)}
        >
          {webgl === false ? (
            <div className="absolute inset-0">
              <Figure asset={poster} className="h-full w-full" ratio="auto" sizes="(min-width: 1024px) 66vw, 100vw" />
              <SceneStatus
                kind="unsupported"
                title="3D tidak tersedia di perangkat ini"
                message="Browser atau perangkat Anda tidak mendukung WebGL. Semua informasi ruang tetap tersedia melalui direktori ruang dan denah 2D di bawah."
              />
            </div>
          ) : webgl === null ? (
            <SceneStatus kind="loading" title="Memeriksa dukungan 3D…" />
          ) : lost ? (
            <>
              <SceneStatus
                kind="error"
                title="Visualisasi 3D terhenti"
                message="Konteks grafis perangkat hilang (misalnya karena memori GPU penuh). Direktori ruang dan denah 2D tetap dapat digunakan."
                onRetry={retry}
              />
            </>
          ) : (
            <SceneErrorBoundary
              fallback={(reset) => (
                <SceneStatus
                  kind="error"
                  title="Model 3D gagal dimuat"
                  message="Terjadi kesalahan saat menampilkan model. Gunakan denah 2D di bawah atau coba lagi."
                  onRetry={() => {
                    reset();
                    retry();
                  }}
                />
              )}
            >
              {!ready && <SceneStatus kind="loading" title="Memuat visualisasi…" message="Menyiapkan model konseptual villa." />}
              <VillaCanvas
                key={canvasKey}
                className="absolute inset-0"
                state={{ ...state, ambient }}
                quality={quality}
                reducedMotion={reducedMotion}
                inView={inView}
                onSelectRoom={selectRoom}
                onHoverRoom={hoverRoom}
                onReady={() => setReady(true)}
                onContextLost={() => setLost(true)}
                apiRef={apiRef}
                wheelActive={wheelActive}
              />
            </SceneErrorBoundary>
          )}

          {/* Label status konseptual */}
          <div className="pointer-events-none absolute bottom-[4.5rem] left-3 z-20 sm:bottom-auto sm:left-auto sm:right-3 sm:top-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/70 px-3 py-1 text-xs font-semibold text-paper backdrop-blur-sm">
              <span aria-hidden>◇</span> Visualisasi konseptual
            </span>
          </div>

          {/* Mode tampilan */}
          {webgl !== false && (
            <div className="absolute left-3 top-3 z-20 flex flex-col gap-2">
              <div role="radiogroup" aria-label="Tampilan lantai 3D" className="inline-flex rounded-[2px] bg-paper/95 p-1 shadow-sm">
                {VIEW_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={state.viewMode === m.id}
                    onClick={() => dispatch({ type: "setViewMode", mode: m.id })}
                    className={`min-h-9 rounded-[2px] px-3 text-xs font-semibold transition-colors sm:text-sm ${
                      state.viewMode === m.id ? "bg-ink text-paper" : "text-ink/75 hover:text-ink"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              {hintOpen && ready && (
                <div className="hidden max-w-[16rem] items-start gap-2 rounded-[2px] bg-ink/80 p-3 text-xs leading-relaxed text-paper backdrop-blur-sm sm:flex">
                  <p>
                    Seret untuk memutar, klik kanan/dua jari untuk geser, klik kanvas lalu scroll untuk zoom. Pilih lantai
                    lalu klik ruang.
                  </p>
                  <button type="button" onClick={() => setHintOpen(false)} aria-label="Tutup petunjuk" className="shrink-0 p-0.5 hover:text-limestone">
                    <X className="h-4 w-4" aria-hidden />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Toolbar bawah */}
          {webgl !== false && (
            <div className="absolute inset-x-0 bottom-0 z-20 p-3">
              <div
                role="toolbar"
                aria-label="Kontrol kamera dan tampilan"
                className="mx-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-[2px] bg-paper/95 p-1 shadow-sm [scrollbar-width:thin] lg:w-fit"
              >
                {CAMERA_PRESETS.map((p) => (
                  <IconButton key={p.id} label={`Kamera: ${p.label}`} onClick={() => dispatch({ type: "camera", preset: p.id })}>
                    {p.id === "iso" ? <Box className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
                    <span>{p.label}</span>
                  </IconButton>
                ))}
                <span className="mx-1 h-6 w-px shrink-0 bg-ink/15" aria-hidden />
                <IconButton label="Putar ke kiri" onClick={() => apiRef.current?.rotate(-1)}>
                  <RotateCcw className="h-4 w-4" aria-hidden />
                </IconButton>
                <IconButton label="Putar ke kanan" onClick={() => apiRef.current?.rotate(1)}>
                  <RotateCw className="h-4 w-4" aria-hidden />
                </IconButton>
                <IconButton label="Perbesar" onClick={() => apiRef.current?.zoom(1)}>
                  <ZoomIn className="h-4 w-4" aria-hidden />
                </IconButton>
                <IconButton label="Perkecil" onClick={() => apiRef.current?.zoom(-1)}>
                  <ZoomOut className="h-4 w-4" aria-hidden />
                </IconButton>
                <span className="mx-1 h-6 w-px shrink-0 bg-ink/15" aria-hidden />
                <IconButton
                  label="Potongan: sembunyikan atap dan potong dinding lantai 2"
                  pressed={state.cutaway}
                  disabled={state.viewMode !== "whole"}
                  onClick={() => dispatch({ type: "toggle", key: "cutaway" })}
                >
                  <Scissors className="h-4 w-4" aria-hidden />
                  <span>Potongan</span>
                </IconButton>
                <IconButton
                  label="Urai: pisahkan lantai dan atap"
                  pressed={state.exploded}
                  disabled={state.viewMode !== "whole"}
                  onClick={() => dispatch({ type: "toggle", key: "exploded" })}
                >
                  <Layers className="h-4 w-4" aria-hidden />
                  <span>Urai</span>
                </IconButton>
                <IconButton label="Tampilkan label ruang" pressed={state.hotspots} onClick={() => dispatch({ type: "toggle", key: "hotspots" })}>
                  <Tag className="h-4 w-4" aria-hidden />
                  <span>Label</span>
                </IconButton>
                <span className="mx-1 h-6 w-px shrink-0 bg-ink/15" aria-hidden />
                {(Object.keys(LIGHTING_LABEL) as LightingPreset[]).map((l) => {
                  const Icon = LIGHT_ICON[l];
                  return (
                    <IconButton key={l} label={`Cahaya ${LIGHTING_LABEL[l]}`} pressed={state.lighting === l} onClick={() => dispatch({ type: "setLighting", lighting: l })}>
                      <Icon className="h-4 w-4" aria-hidden />
                      <span className="hidden xl:inline">{LIGHTING_LABEL[l]}</span>
                    </IconButton>
                  );
                })}
                <IconButton
                  label={ambient ? "Jeda animasi lingkungan" : reducedMotion ? "Animasi dimatikan (reduced motion)" : "Putar animasi lingkungan"}
                  pressed={!ambient}
                  disabled={reducedMotion}
                  onClick={() => dispatch({ type: "toggle", key: "ambient" })}
                >
                  {ambient ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
                </IconButton>
                <label className="flex h-10 shrink-0 items-center gap-1 px-2 text-xs font-semibold">
                  <span className="sr-only sm:not-sr-only">Kualitas</span>
                  <select
                    value={state.quality}
                    onChange={(e) => dispatch({ type: "setQuality", quality: e.target.value as QualityPreset })}
                    className="h-8 rounded-[2px] border border-ink/15 bg-paper px-1 text-xs"
                    aria-label="Kualitas grafis"
                  >
                    {(Object.keys(QUALITY_LABEL) as QualityPreset[]).map((q) => (
                      <option key={q} value={q}>
                        {QUALITY_LABEL[q]}
                      </option>
                    ))}
                  </select>
                </label>
                <span className="mx-1 h-6 w-px shrink-0 bg-ink/15" aria-hidden />
                <IconButton label="Reset tampilan" onClick={() => dispatch({ type: "reset" })}>
                  <RotateCcw className="h-4 w-4" aria-hidden />
                  <span>Reset</span>
                </IconButton>
              </div>
            </div>
          )}
        </div>

        {/* ─────────── Panel ruang ─────────── */}
        <aside className="flex flex-col gap-6 lg:max-h-[680px] lg:overflow-y-auto lg:pr-1" aria-label="Informasi ruang">
          <RoomPanel room={selectedRoom} onClear={() => dispatch({ type: "selectRoom", id: null })} onShowPlan={showPlan} />
          <RoomDirectory selectedRoomId={state.selectedRoomId} onSelect={selectRoom} />
        </aside>
      </div>

      {/* ─────────── Denah 2D ─────────── */}
      <div ref={planRef} className="scroll-mt-28 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div>
          <h3 className="display mb-4 text-3xl md:text-4xl">Denah lantai interaktif</h3>
          <FloorPlanViewer
            floor={state.planFloor}
            onFloorChange={(f) => dispatch({ type: "setPlanFloor", floor: f })}
            selectedRoomId={state.selectedRoomId}
            onSelectRoom={selectRoom}
            hoveredRoomId={state.hoveredRoomId}
            onHoverRoom={hoverRoom}
          />
        </div>
        <div className="flex flex-col gap-5 lg:pt-14">
          <ConceptNotice>
            <p className="font-semibold">Sinkronisasi denah ↔ model 3D</p>
            <p className="mt-1">
              Denah dan model dibangun dari satu set data ruang dengan ID yang sama, sehingga ruang yang dipilih di satu tempat
              selalu disorot di tempat lain. Batas ruang adalah perkiraan dari gambar raster — bukan poligon terukur.
            </p>
          </ConceptNotice>
          <div>
            <p className="eyebrow mb-3 text-bronze-text">Legenda</p>
            <ul className="grid grid-cols-2 gap-2 text-xs text-ink/80">
              {[
                ["#EFE6D6", "Ruang hidup"],
                ["#E7DCC9", "Kamar tidur"],
                ["#DCE3E5", "Kamar mandi"],
                ["#E6E1D7", "Servis"],
                ["#DCD3C0", "Ruang luar (garis putus)"],
                ["#A68A62", "Ruang dipilih"],
              ].map(([c, l]) => (
                <li key={l} className="flex items-center gap-2">
                  <span className="h-4 w-4 shrink-0 border border-ink/40" style={{ background: c }} aria-hidden />
                  {l}
                </li>
              ))}
              <li className="flex items-center gap-2">
                <span className="h-4 w-4 shrink-0 border border-ink/40 bg-[repeating-linear-gradient(45deg,#A68A62_0_1px,transparent_1px_4px)]" aria-hidden />
                Void
              </li>
              <li className="flex items-center gap-2">
                <span className="h-4 w-4 shrink-0 border border-dashed border-slate" aria-hidden />
                Bayangan lantai 1
              </li>
            </ul>
          </div>
          <details className="group rounded-[2px] border hairline bg-paper p-4 text-sm">
            <summary className="cursor-pointer list-none font-semibold marker:content-none">
              <span className="flex items-center justify-between">
                Catatan ketidaksesuaian blueprint ({BLUEPRINT_DISCREPANCIES.length})
                <span aria-hidden className="transition-transform group-open:rotate-45">+</span>
              </span>
            </summary>
            <ul className="mt-3 space-y-2 text-[0.82rem] leading-relaxed text-ink/75">
              {BLUEPRINT_DISCREPANCIES.map((d) => (
                <li key={d} className="flex gap-2">
                  <span aria-hidden className="text-bronze-text">—</span>
                  {d}
                </li>
              ))}
            </ul>
          </details>
        </div>
      </div>
    </div>
  );
}
