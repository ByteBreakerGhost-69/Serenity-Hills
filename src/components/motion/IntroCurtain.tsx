"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

/**
 * Pembuka merek singkat (sekali per sesi): nama Serenity Hills dan garis ukur, lalu tirai terangkat.
 * Maksimal ±1,4 detik, bisa dilewati dengan klik/Escape, dan tidak tampil pada reduced motion.
 */
export function IntroCurtain() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || navigator.webdriver || sessionStorage.getItem("sh-intro") === "1") {
      el.remove();
      return;
    }
    sessionStorage.setItem("sh-intro", "1");
    el.style.display = "flex";
    const tl = gsap.timeline({ onComplete: () => el.remove() });
    tl.from(el.querySelector("[data-word]"), { yPercent: 110, duration: 0.7, ease: "expo.out" })
      .from(el.querySelector("[data-rule]"), { scaleX: 0, duration: 0.6, ease: "expo.out" }, "-=0.45")
      .to(el, { yPercent: -100, duration: 0.75, ease: "expo.inOut" }, "+=0.25");
    const skip = () => tl.progress(1);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && skip();
    el.addEventListener("click", skip);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      tl.kill();
    };
  }, []);
  return (
    <div ref={ref} aria-hidden className="fixed inset-0 z-[100] hidden items-center justify-center bg-ink text-paper" style={{ display: "none" }}>
      <div className="flex flex-col items-center gap-4">
        <span className="block overflow-hidden">
          <span data-word className="display block text-5xl md:text-7xl">
            Serenity Hills
          </span>
        </span>
        <span data-rule className="measure-rule block h-2 w-40 origin-center border-x border-limestone/80 bg-[linear-gradient(currentColor,currentColor)] bg-[length:100%_1px] bg-center bg-no-repeat text-limestone/80" />
      </div>
    </div>
  );
}
