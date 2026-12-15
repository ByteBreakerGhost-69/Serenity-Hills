"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useReducedMotion, type MotionValue } from "motion/react";
import { Pause, Play } from "lucide-react";
import { useInView, useWebGLSupport } from "@/features/scene/SceneShell";
import { resolveQuality } from "@/features/scene/quality";

const VillaCanvas = dynamic(() => import("@/features/villa/VillaCanvas"), { ssr: false });

const HERO_STATE = {
  viewMode: "whole" as const,
  cutaway: false,
  exploded: false,
  hotspots: false,
  selectedRoomId: null,
  cameraRequest: { preset: "iso" as const, nonce: 0 },
  lighting: "evening" as const,
};

/**
 * Hero sinematik: poster render tampil lebih dulu (LCP), lalu scene 3D villa dimuat saat browser idle.
 * Drift kamera dapat dijeda dan mati otomatis pada reduced motion / koneksi hemat data.
 */
export function HeroScene({ progress }: { progress?: MotionValue<number> } = {}) {
  const reduced = !!useReducedMotion();
  const webgl = useWebGLSupport();
  const [load, setLoad] = useState(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(true);
  const { ref, inView } = useInView<HTMLDivElement>("0px");

  useEffect(() => {
    if (!webgl) return;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (nav.connection?.saveData) return;
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const id = w.requestIdleCallback ? w.requestIdleCallback(() => setLoad(true), { timeout: 2500 }) : window.setTimeout(() => setLoad(true), 1200);
    return () => {
      if (!w.requestIdleCallback) window.clearTimeout(id);
    };
  }, [webgl]);

  const animate = playing && !reduced;

  return (
    <div ref={ref} className="absolute inset-0">
      <Image
        src="/images/renders/hero-dusk.jpg"
        alt="Visualisasi konseptual Private Villa Serenity Hills saat senja di tengah taman tropis."
        fill
        priority
        sizes="100vw"
        className={`object-cover transition-opacity duration-1000 ${ready ? "opacity-0" : "opacity-100"}`}
      />
      {load && (
        <VillaCanvas
          className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}
          mode="hero"
          state={{ ...HERO_STATE, ambient: animate }}
          quality={resolveQuality("auto") === "high" ? "balanced" : resolveQuality("auto")}
          reducedMotion={reduced}
          inView={inView}
          onReady={() => window.setTimeout(() => setReady(true), 400)}
          scrollProgress={progress}
        />
      )}
      {/* Overlay kontras untuk teks */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-ink/40" aria-hidden />
      {load && !reduced && (
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? "Jeda gerakan kamera latar" : "Putar gerakan kamera latar"}
          className="on-dark absolute bottom-6 right-6 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-paper/40 bg-ink/40 text-paper backdrop-blur hover:bg-ink/70"
        >
          {playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
        </button>
      )}
    </div>
  );
}
