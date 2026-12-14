import Link from "next/link";
import type { ResidenceCategory } from "@/content/types";

export function InquiryCta({ interest }: { interest?: ResidenceCategory | "general" }) {
  const href = interest ? `/contact?minat=${interest}` : "/contact";
  return (
    <section className="on-dark relative overflow-hidden bg-forest text-paper">
      <div className="drafting-grid-dark absolute inset-0 opacity-60" aria-hidden />
      <div className="container-wide relative grid gap-8 py-20 md:grid-cols-12 md:items-end md:py-28">
        <div className="md:col-span-8">
          <p className="eyebrow mb-4 text-limestone">Private Inquiry</p>
          <h2 className="display text-[2.6rem] sm:text-5xl md:text-6xl">Ingin mengikuti perkembangan Serenity Hills?</h2>
          <p className="mt-5 max-w-xl leading-relaxed text-paper/75">
            Sampaikan minat Anda. Formulir saat ini berjalan dalam mode demo dan belum terhubung ke tim proyek.
          </p>
        </div>
        <div className="md:col-span-4 md:text-right">
          <Link
            href={href}
            className="group inline-flex min-h-12 items-center gap-3 rounded-[2px] bg-paper px-7 py-4 text-sm font-semibold text-ink transition-colors hover:bg-limestone"
          >
            Sampaikan minat
            <span aria-hidden className="transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
