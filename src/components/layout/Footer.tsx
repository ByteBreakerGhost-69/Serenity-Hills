import Link from "next/link";
import { FOOTER_GROUPS } from "@/content/site";
import { ESTATE } from "@/content/estate";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="on-dark bg-ink text-paper">
      <div className="container-wide grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-5">
          <div className="flex items-center gap-3">
            <Logo className="h-10 w-10 text-limestone" />
            <span className="display text-2xl tracking-[0.08em]">SERENITY HILLS</span>
          </div>
          <p className="mt-6 max-w-md text-[0.95rem] leading-relaxed text-paper/75">{ESTATE.tagline}</p>
          <div className="mt-8 max-w-md border-l-2 border-bronze pl-4 text-sm leading-relaxed text-paper/70">
            <p className="eyebrow mb-2 text-limestone">Status proyek</p>
            <p>{ESTATE.statusNote}</p>
          </div>
        </div>
        {FOOTER_GROUPS.map((group) => (
          <nav key={group.title} aria-label={group.title} className="md:col-span-2 lg:col-span-2">
            <p className="eyebrow text-limestone">{group.title}</p>
            <ul className="mt-5 space-y-3">
              {group.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-sm text-paper/80 transition-colors hover:text-paper">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-paper/10">
        <div className="container-wide flex flex-col gap-3 py-6 text-xs text-paper/60 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Serenity Hills — konsep. Identitas pengembang dan kontak resmi menunggu konfirmasi pemilik proyek.</p>
          <p>Visual dan model 3D: visualisasi ilustratif, tidak untuk pengukuran.</p>
        </div>
      </div>
    </footer>
  );
}
