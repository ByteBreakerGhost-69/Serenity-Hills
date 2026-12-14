import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AMENITY_CATEGORY_LABEL, DISTRICTS, DISTRICT_CATEGORY_META, getAmenity, getDistrict } from "@/content/estate";
import { RESIDENCES } from "@/content/residences";
import { GALLERY } from "@/content/gallery";
import { PageIntro } from "@/components/ui/PageIntro";
import { LinkButton } from "@/components/ui/Button";
import { StatusChip } from "@/components/ui/StatusChip";
import { Figure } from "@/components/ui/Figure";
import { ConceptNotice } from "@/components/ui/ConceptNotice";
import { InquiryCta } from "@/components/ui/InquiryCta";
import { DistrictMiniMap } from "@/features/masterplan/DistrictMiniMap";
import { formatMeasurement } from "@/lib/format";

export function generateStaticParams() {
  return DISTRICTS.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = getDistrict(slug);
  if (!d) return { title: "Distrik tidak ditemukan" };
  return { title: d.name, description: d.shortDescription, alternates: { canonical: `/estate/districts/${d.slug}` } };
}

const DISTRICT_IMAGE: Record<string, string> = {
  "villa-enclave": "villa-aerial",
  "garden-townhouses": "district-townhouses",
  "the-residences": "district-residences",
  "the-avenue": "district-residences",
  "central-park": "estate-park",
};

export default async function DistrictPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = getDistrict(slug);
  if (!d) notFound();
  const residences = RESIDENCES.filter((r) => d.linkedResidenceIds.includes(r.id));
  const amenities = d.linkedAmenityIds.map(getAmenity).filter((a) => !!a);
  const image = GALLERY.find((g) => g.id === (DISTRICT_IMAGE[d.id] ?? "estate-aerial"))!.image;
  const idx = DISTRICTS.findIndex((x) => x.id === d.id);
  const next = DISTRICTS[(idx + 1) % DISTRICTS.length];

  return (
    <>
      <PageIntro
        eyebrow={DISTRICT_CATEGORY_META[d.category].label}
        title={d.name}
        crumbs={[{ href: "/", label: "Beranda" }, { href: "/estate", label: "The Estate" }, { href: "/estate/masterplan", label: "Masterplan" }, { label: d.name }]}
        intro={<p>{d.longDescription}</p>}
        aside={
          <div className="flex flex-col gap-3 md:items-end">
            <StatusChip status={d.status} />
            <LinkButton href={`/estate/masterplan?distrik=${d.slug}`} variant="secondary">Kembali ke masterplan</LinkButton>
          </div>
        }
      />
      <section className="container-wide grid gap-10 py-16 md:py-24 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Figure asset={image} priority sizes="(min-width: 1024px) 58vw, 100vw" />
        </div>
        <div className="flex flex-col gap-8 lg:col-span-5">
          <div>
            <p className="eyebrow mb-3 text-bronze-text">Posisi dalam kawasan</p>
            <DistrictMiniMap districtId={d.id} />
          </div>
          {(d.landArea || d.unitEstimate) && (
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[2px] border hairline bg-line">
              {d.landArea && <div className="bg-paper p-4"><dt className="text-[0.7rem] uppercase tracking-wider text-slate">Lahan indikatif</dt><dd className="display text-3xl tabular">{formatMeasurement(d.landArea)}</dd></div>}
              {d.unitEstimate && <div className="bg-paper p-4"><dt className="text-[0.7rem] uppercase tracking-wider text-slate">Unit indikatif</dt><dd className="display text-3xl tabular">{formatMeasurement(d.unitEstimate)}</dd></div>}
            </dl>
          )}
          <ConceptNotice>Angka dan tata letak berasal dari studi konsep awal dan dapat berubah setelah perencanaan resmi.</ConceptNotice>
        </div>
      </section>
      {(residences.length > 0 || amenities.length > 0) && (
        <section className="border-t hairline bg-paper py-16">
          <div className="container-wide grid gap-12 md:grid-cols-2">
            {residences.length > 0 && (
              <div>
                <h2 className="display text-4xl">Hunian di distrik ini</h2>
                <ul className="mt-6 space-y-3">
                  {residences.map((r) => (
                    <li key={r.id}>
                      <Link href={`/residences/${r.slug}`} className="group flex items-center justify-between rounded-[2px] border hairline bg-ivory p-5 hover:bg-limestone-soft">
                        <span><span className="display block text-2xl">{r.name}</span><span className="text-sm text-slate">{r.tagline}</span></span>
                        <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {amenities.length > 0 && (
              <div>
                <h2 className="display text-4xl">Fasilitas terkait</h2>
                <ul className="mt-6 divide-y hairline border-y hairline">
                  {amenities.map((a) => (
                    <li key={a.id} className="flex items-start justify-between gap-4 py-4">
                      <span><span className="font-semibold">{a.name}</span><span className="mt-1 block text-sm text-ink/70">{a.description}</span></span>
                      <span className="shrink-0 text-xs text-slate">{AMENITY_CATEGORY_LABEL[a.category]}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}
      <section className="container-wide py-12">
        <Link href={`/estate/districts/${next.slug}`} className="group flex items-center justify-between border-y hairline py-8">
          <span><span className="eyebrow block text-slate">Distrik berikutnya</span><span className="display text-4xl">{next.name}</span></span>
          <ArrowRight className="h-6 w-6 transition-transform group-hover:translate-x-1" aria-hidden />
        </Link>
      </section>
      <InquiryCta />
    </>
  );
}
