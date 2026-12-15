"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import type { AssetReference } from "@/content/types";

/**
 * Gambar dengan parallax halus: foto bergeser ±5% lebih lambat dari halaman saat digulir.
 * Hanya transform (tanpa layout), dan diam total pada reduced motion.
 */
export function ParallaxFigure({ asset, sizes, className = "" }: { asset: AssetReference; sizes: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-5%", "5%"]);
  return (
    <div ref={ref} data-animate="image" className={`relative overflow-hidden bg-limestone-soft ${className}`} style={{ aspectRatio: `${asset.width} / ${asset.height}` }}>
      <motion.div className="absolute inset-x-0 -inset-y-[6%]" style={{ y: reduce ? 0 : y }}>
        <Image
          src={asset.src}
          alt={asset.alt}
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-[1200ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.03]"
        />
      </motion.div>
    </div>
  );
}
