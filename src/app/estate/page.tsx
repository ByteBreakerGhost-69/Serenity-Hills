import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DISTRICTS, DISTRICT_CATEGORY_META, ESTATE } from "@/content/estate";
import { GALLERY } from "@/content/gallery";
import { PageIntro } from "@/components/ui/PageIntro";
import { LinkButton } from "@/components/ui/Button";
import { Figure } from "@/components/ui/Figure";
import { StatusChip } from "@/components/ui/StatusChip";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LandUseBar } from "@/components/ui/LandUseBar";
import { ConceptNotice } from "@/components/ui/ConceptNotice";
import { Reveal } from "@/components/ui/Reveal";
import { InquiryCta } from "@/components/ui/InquiryCta";
import { formatMeasurement } from "@/lib/format";

export const metadata: Metadata = {
  title: "The Estate",
  description: "Gambaran konsep kawasan Serenity Hills: distrik hunian, taman pusat, fasilitas, dan komposisi lahan indikatif.",
  alternates: { canonical: "/estate" },
};

export default function EstatePage() {
  const aerial = GALLERY.find((g) => g.id === "estate-aerial")!.image;
  return (
    <>
      <PageIntro
        eyebrow="The Estate · konsep"
        title="Sebuah kawasan yang tersusun di sekitar taman"
        crumbs={[{ href: "/", label: "Beranda" }, { label: "The Estate" }]}
        intro={<p>{ESTATE.tagline} Serenity Hills membagi kawasan menjadi distrik dengan karakter berbeda, disatukan oleh Central Park, danau, dan koridor hijau.</p>}
        aside={
          <div className="flex flex-col gap-3 md:items-end">
            <LinkButton href="/estate/masterplan" arrow>Buka masterplan interaktif</LinkButton>
            <LinkButton href="/estate/masterplan?mode=3d" variant="secondary">Lihat kawasan 3D</LinkButton>
          </div>
        }
      />
      <section className="container-wide py-16 md:py-24">
        <Figure asset={aerial} priority sizes="100vw" ratio="16 / 8" />
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <ConceptNotice className="md:col-span-2">{ESTATE.statusNote}</ConceptNotice>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[2px] border hairline bg-line">
            <div className="bg-paper p-4"><dt className="text-[0.7rem] uppercase tracking-wider text-slate">Luas indikatif</dt><dd className="display text-3xl tabular">{formatMeasurement(ESTATE.siteArea)}</dd></div>
            <div className="bg-paper p-4"><dt className="text-[0.7rem] uppercase tracking-wider text-slate">Unit indikatif</dt><dd className="display text-3xl tabular">{formatMeasurement(ESTATE.unitEstimate)}</dd></div>
          </dl>
        </div>
        <div className="mt-16"><LandUseBar /></div>
      </section>
      <section className="border-t hairline bg-paper py-16 md:py-24">
        <div className="container-wide">
          <SectionHeading eyebrow="Distrik" title="Karakter setiap distrik" intro="Nama distrik adalah nama kerja dan dapat berubah." />
          <ul className="mt-12 grid gap-px overflow-hidden rounded-[2px] border hairline bg-line md:grid-cols-2">
            {DISTRICTS.map((d, i) => (
              <Reveal as="li" key={d.id} delay={(i % 2) * 0.05} className="bg-paper">
                <Link href={`/estate/districts/${d.slug}`} className="group flex h-full flex-col gap-4 p-6 transition-colors hover:bg-ivory md:p-8">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate">
                      <span className="h-3 w-3 rounded-full border" style={{ background: DISTRICT_CATEGORY_META[d.category].fill, borderColor: DISTRICT_CATEGORY_META[d.category].stroke }} aria-hidden />
                      {DISTRICT_CATEGORY_META[d.category].label}
                    </span>
                    {d.landArea && <span className="text-xs text-slate tabular">{formatMeasurement(d.landArea)} · konsep</span>}
                  </div>
                  <h3 className="display flex items-center justify-between text-3xl md:text-4xl">
                    {d.name}
                    <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden />
                  </h3>
                  <p className="text-sm leading-relaxed text-ink/70">{d.shortDescription}</p>
                  <StatusChip status={d.status} className="mt-auto self-start" />
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
      <InquiryCta />
    </>
  );
}
