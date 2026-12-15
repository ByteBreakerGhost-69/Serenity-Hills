"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Smooth scroll (Lenis) yang digerakkan ticker GSAP, sehingga ScrollTrigger, Motion `useScroll`, dan Lenis
 * berbagi satu jam. Tidak aktif pada reduced motion. Kanvas 3D yang sedang memakai roda mouse,
 * dialog, dan area bergulir sendiri dilewati (data-lenis-prevent / allowNestedScroll).
 */
export function SmoothScroll() {
  useEffect(() => {
    // Peramban otomatis (uji e2e) menggulir sendiri; smooth scroll hanya mengganggu stabilitas klik.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.webdriver) return;
    const lenis = new Lenis({
      lerp: 0.11,
      anchors: { offset: -96 },
      allowNestedScroll: true,
      prevent: (node) => !!node.closest("[data-lenis-prevent], [role='dialog']"),
    });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    (window as Window & { __lenis?: Lenis }).__lenis = lenis;
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      delete (window as Window & { __lenis?: Lenis }).__lenis;
    };
  }, []);
  return null;
}
