"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, type ReactNode } from "react";
import { HeroScene } from "./HeroScene";

/** Keterangan per titik kamera; fakta diambil dari docs/elevation-spec.md (bukan klaim baru). */
const CAPTIONS = [
  { from: 0.24, to: 0.5, kicker: "Tampak depan", text: "Tujuh bay per lantai, dibaca dari elevasi blueprint referensi." },
  { from: 0.52, to: 0.74, kicker: "Portico", text: "Pier persegi setinggi dua lantai membingkai pintu masuk." },
  { from: 0.78, to: 1, kicker: "Balkon", text: "Railing kaca di lantai 2 menghadap taman depan." },
];

function Caption({ progress, from, to, kicker, text }: { progress: MotionValue<number>; from: number; to: number; kicker: string; text: string }) {
  // Keterangan terakhir tetap tampil sampai akhir urutan (rentang input harus di dalam 0–1).
  const opacity = useTransform(progress, to >= 1 ? [from, from + 0.05, 1] : [from, from + 0.05, to - 0.05, to], to >= 1 ? [0, 1, 1] : [0, 1, 1, 0]);
  const y = useTransform(progress, [from, from + 0.05], [16, 0]);
  return (
    <motion.div style={{ opacity, y }} className="absolute inset-x-0 bottom-0 pb-16 md:pb-24" aria-hidden>
      <div className="container-wide">
        <p className="eyebrow measure text-limestone">{kicker}</p>
        <p className="display mt-3 max-w-xl text-3xl leading-tight md:text-5xl">{text}</p>
      </div>
    </motion.div>
  );
}

/**
 * Hero bergulir: kamera villa berpindah lewat empat titik mengikuti scroll halaman (tanpa membajak scroll).
 * Reduced motion: hero satu layar biasa (CSS motion-reduce), kamera diam, tanpa keterangan bertahap.
 */
export function HeroSequence({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const introOpacity = useTransform(scrollYProgress, [0, 0.1, 0.18], [1, 1, 0]);
  const introY = useTransform(scrollYProgress, [0, 0.18], [0, -32]);
  // elemen yang sudah memudar tidak boleh tetap bisa difokus/diklik
  const introVisibility = useTransform(scrollYProgress, (p) => (p > 0.18 ? "hidden" : "visible"));

  return (
    <section ref={ref} className="on-dark relative h-[260svh] bg-ink text-paper motion-reduce:h-[100svh]">
      <div className="sticky top-0 flex h-[100svh] items-end overflow-hidden">
        <HeroScene progress={reduce ? undefined : scrollYProgress} />
        <motion.div
          style={{ opacity: reduce ? 1 : introOpacity, y: reduce ? 0 : introY, visibility: reduce ? "visible" : introVisibility }}
          className="container-wide relative z-10 pb-16 pt-32 md:pb-24"
        >
          {children}
        </motion.div>
        {/* Disembunyikan lewat CSS (bukan render bersyarat) agar markup server & klien sama. */}
        <div className="pointer-events-none absolute inset-0 z-10 motion-reduce:hidden">
          {CAPTIONS.map((c) => (
            <Caption key={c.kicker} progress={scrollYProgress} {...c} />
          ))}
        </div>
      </div>
    </section>
  );
}
