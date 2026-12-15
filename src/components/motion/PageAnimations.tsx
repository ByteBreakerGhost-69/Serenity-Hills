"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * Koreografi scroll satu tempat untuk seluruh halaman (diaktifkan lewat atribut data, bukan per komponen):
 *  - [data-animate="lines"]  judul muncul per baris dari balik masker;
 *  - [data-animate="image"]  gambar tersingkap dari bawah (clip-path) sambil sedikit mengecil;
 *  - [data-animate="draw"]   garis/rute digambar mengikuti scroll (scrub).
 * Reduced motion: tidak ada yang dijalankan; konten tampil apa adanya.
 */
export function PageAnimations() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let splits: SplitText[] = [];
    const ctx = gsap.context(() => {
      document.querySelectorAll<HTMLElement>("main [data-animate='lines']").forEach((el) => {
        const split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "split-line" });
        splits.push(split);
        gsap.from(split.lines, {
          yPercent: 105,
          duration: 1.05,
          ease: "expo.out",
          stagger: 0.09,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });
      document.querySelectorAll<HTMLElement>("main [data-animate='image']").forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: "inset(18% 0% 0% 0%)", scale: 1.06 },
          { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 85%", once: true } },
        );
      });
      document.querySelectorAll<HTMLElement>("main [data-animate='draw']").forEach((el) => {
        gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, ease: "none", transformOrigin: "left center", scrollTrigger: { trigger: el, start: "top 80%", end: "top 35%", scrub: 0.6 } });
      });
    });
    // tinggi halaman berubah setelah gambar/kanvas dimuat
    const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => {
      window.clearTimeout(refresh);
      ctx.revert();
      splits.forEach((s) => s.revert());
      splits = [];
    };
  }, [pathname]);
  return null;
}
