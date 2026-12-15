import type { ReactNode } from "react";
import { Breadcrumbs } from "./Breadcrumbs";

/** Pembuka halaman dalam (bukan homepage). */
export function PageIntro({
  eyebrow,
  title,
  intro,
  crumbs,
  aside,
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  crumbs: { href?: string; label: string }[];
  aside?: ReactNode;
}) {
  return (
    <section className="drafting-grid border-b hairline pt-28 md:pt-36">
      <div className="container-wide pb-14 md:pb-20">
        <Breadcrumbs items={crumbs} />
        <div className="mt-10 grid gap-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <p className="eyebrow measure mb-5 text-bronze-text">{eyebrow}</p>
            <h1 data-animate="lines" className="display text-[2.8rem] sm:text-6xl md:text-[4.6rem]">{title}</h1>
            {intro && <div className="mt-7 max-w-2xl text-[1.05rem] leading-relaxed text-ink/75">{intro}</div>}
          </div>
          {aside && <div className="md:col-span-4">{aside}</div>}
        </div>
      </div>
    </section>
  );
}
