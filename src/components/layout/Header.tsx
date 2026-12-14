"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { NAV_ITEMS } from "@/content/site";
import { Logo } from "./Logo";

function isActive(pathname: string, href: string) {
  if (href === "/estate") return pathname === "/estate" || (pathname.startsWith("/estate/") && !pathname.startsWith("/estate/masterplan"));
  return pathname === href || pathname.startsWith(href + "/");
}

export function Header() {
  const pathname = usePathname();
  const overHero = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Tutup menu ketika rute berubah.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  const close = useCallback(() => {
    setOpen(false);
    menuButtonRef.current?.focus();
  }, []);

  // Focus trap + Escape + kunci scroll ketika menu mobile terbuka.
  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const focusables = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? []);
    focusables()[0]?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
      if (e.key === "Tab") {
        const items = focusables();
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, close]);

  const transparent = overHero && !scrolled && !open;

  return (
    <>
    <header
      className={[
        "fixed inset-x-0 top-0 z-50 transition-[background-color,color,box-shadow,border-color] duration-300 ease-[var(--ease-out-soft)]",
        transparent
          ? "on-dark border-b border-transparent bg-gradient-to-b from-ink/55 to-transparent text-paper"
          : "border-b hairline bg-ivory/95 text-ink shadow-[0_1px_0_rgba(16,27,43,0.04)] backdrop-blur-md",
      ].join(" ")}
    >
      <div className="container-wide flex h-16 items-center justify-between gap-6 md:h-20">
        <Link href="/" className="group flex items-center gap-3" aria-label="Serenity Hills — beranda">
          <Logo className="h-8 w-8 transition-transform duration-500 group-hover:rotate-[8deg]" />
          <span className="flex flex-col leading-none">
            <span className="display whitespace-nowrap text-[1.2rem] tracking-[0.08em] sm:text-[1.35rem]">SERENITY HILLS</span>
            <span className="eyebrow mt-1 whitespace-nowrap text-[0.58rem] opacity-75">Immersive Estate · Konsep</span>
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={[
                      "relative whitespace-nowrap px-2.5 py-2 text-[0.86rem] font-medium transition-opacity xl:px-3",
                      "after:absolute after:inset-x-3 after:-bottom-0.5 after:h-px after:origin-left after:bg-current after:transition-transform after:duration-300",
                      active ? "after:scale-x-100" : "opacity-80 after:scale-x-0 hover:opacity-100 hover:after:scale-x-100",
                    ].join(" ")}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/contact"
            className={[
              "hidden whitespace-nowrap rounded-[2px] border px-4 py-2.5 text-[0.8rem] font-semibold tracking-wide transition-colors sm:inline-flex",
              transparent
                ? "border-paper/60 hover:bg-paper hover:text-ink"
                : "border-ink bg-ink text-paper hover:bg-forest hover:border-forest",
            ].join(" ")}
          >
            Private Inquiry
          </Link>
          <button
            ref={menuButtonRef}
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-6 w-6" aria-hidden /> : <Menu className="h-6 w-6" aria-hidden />}
          </button>
        </div>
      </div>
    </header>

      {/* Menu di luar <header>: backdrop-filter pada header menjadi containing block bagi elemen fixed. */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto bg-ivory text-ink md:top-20 lg:hidden"
          >
            <nav aria-label="Navigasi mobile" className="container-wide flex min-h-full flex-col py-8">
              <ul className="flex flex-col divide-y hairline border-y hairline">
                {[{ href: "/", label: "Beranda" }, ...NAV_ITEMS, { href: "/faq", label: "FAQ" }].map((item, i) => (
                  <motion.li
                    key={item.href}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.04 * i, duration: 0.3 }}
                  >
                    <Link
                      href={item.href}
                      aria-current={pathname === item.href ? "page" : undefined}
                      className="flex items-center justify-between py-4 display text-3xl"
                      onClick={() => setOpen(false)}
                    >
                      {item.label}
                      <span aria-hidden className="text-base text-bronze-text">→</span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <Link
                href="/contact"
                onClick={() => setOpen(false)}
                className="mt-8 inline-flex justify-center rounded-[2px] bg-ink px-6 py-4 text-sm font-semibold tracking-wide text-paper"
              >
                Private Inquiry
              </Link>
              <p className="mt-6 text-sm text-slate">
                Serenity Hills adalah konsep pengembangan. Seluruh visual bersifat ilustratif.
              </p>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
