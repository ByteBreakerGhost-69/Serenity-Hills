"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

const nf = new Intl.NumberFormat("id-ID");

/**
 * Menghitung naik angka pertama di dalam teks (mis. "±2.300 unit") saat masuk layar.
 * Teks lengkap ada di HTML sejak awal (SEO, pembaca layar); reduced motion: langsung angka akhir.
 */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const m = value.match(/^(\D*)([\d.]+)(.*)$/);
  useEffect(() => {
    const el = ref.current;
    if (!el || !m || !inView || reduce) return;
    const [, pre, num, post] = m;
    const target = Number(num.replace(/\./g, ""));
    if (!Number.isFinite(target)) return;
    const controls = animate(0, target, {
      duration: 1.1,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        el.textContent = `${pre}${nf.format(Math.round(v))}${post}`;
      },
      onComplete: () => {
        el.textContent = value;
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce, value]);
  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  );
}
