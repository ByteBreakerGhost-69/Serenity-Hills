import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Box } from "lucide-react";
import { RESIDENCES, RESIDENCE_CATEGORY_META, getResidence } from "@/content/residences";
import { getDistrict } from "@/content/estate";
import { GALLERY } from "@/content/gallery";
import { PageIntro } from "@/components/ui/PageIntro";
import { StatusChip } from "@/components/ui/StatusChip";
import { Figure } from "@/components/ui/Figure";
import { LinkButton } from "@/components/ui/Button";
import { ConceptNotice } from "@/components/ui/ConceptNotice";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";
import { InquiryCta } from "@/components/ui/InquiryCta";
import { VillaExplorer } from "@/features/villa/VillaExplorer";
import { formatMeasurement } from "@/lib/format";

export function generateStaticParams() {
  return RESIDENCES.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const r = getResidence(slug);
  if (!r) return { title: "Hunian tidak ditemukan" };
  return {
    title: r.name,
    description: r.summary,
    alternates: { canonical: `/residences/${r.slug}` },
    openGraph: { title: `${r.name} · Serenity Hills`, description: r.summary, images: [{ url: r.poster.src, alt: r.poster.alt }] },
  };
}

export default async function ResidencePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const residence = getResidence(slug);
  if (!residence) notFound();
  const district = getDistrict(residence.districtId);
  const cat = RESIDENCE_CATEGORY_META[residence.category];
  const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? null;

  const facts = [
    residence.plotDimensions && {
      label: "Lahan",
      value: `${residence.plotDimensions.widthM} × ${residence.plotDimensions.depthM} m`,
      sub: residence.plotArea ? formatMeasurement(residence.plotArea) : undefined,
    },
    residence.buildingArea && { label: "Luas bangunan", value: formatMeasurement(residence.buildingArea) },
    residence.floors && { label: "Jumlah lantai", value: `${residence.floors} lantai` },
    residence.bedroomLabel && { label: "Kamar tidur", value: residence.bedroomLabel },
    residence.bathroomLabel && { label: "Kamar mandi", value: residence.bathroomLabel },
    residence.garageSpaces && { label: "Garasi", value: `${residence.garageSpaces} mobil` },
  ].filter(Boolean) as { label: string; value: string; sub?: string }[];

  const gallery = residence.hasExplorer ? GALLERY.filter((g) => g.id.startsWith("villa-") || g.id === "blueprint") : [];

  return (
    <>
      <PageIntro
        eyebrow={`${cat.label} · ${district?.name ?? ""}`}
        title={residence.name}
        crumbs={[
          { href: "/", label: "Beranda" },
          { href: "/estate/masterplan", label: "The Estate" },
          ...(district ? [{ href: `/estate/districts/${district.slug}`, label: district.name }] : []),
          { href: "/residences", label: "Residences" },
          { label: residence.name },
        ]}
        intro={
          <>
            <p className="display text-2xl italic text-ink/70">{residence.tagline}</p>
            <p className="mt-4">{residence.summary}</p>
          </>
        }
        aside={
          <div className="flex flex-col items-start gap-4 md:items-end">
            <StatusChip status={residence.status} />
            <div className="flex flex-wrap gap-3 md:justify-end">
              {residence.hasExplorer && (
                <LinkButton href="#jelajah" arrow>
                  Jelajahi 3D & denah
                </LinkButton>
              )}
              <LinkButton href="/estate/masterplan" variant="secondary">
                Kembali ke masterplan
              </LinkButton>
            </div>
          </div>
        }
      />

      <section className="container-wide grid gap-10 py-16 md:py-24 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Figure asset={residence.poster} priority sizes="(min-width: 1024px) 58vw, 100vw" />
        </div>
        <div className="flex flex-col gap-8 lg:col-span-5">
          {facts.length > 0 ? (
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[2px] border hairline bg-line">
              {facts.map((f) => (
                <div key={f.label} className="bg-paper p-5">
                  <dt className="eyebrow text-slate">{f.label}</dt>
                  <dd className="display mt-2 text-3xl tabular">{f.value}</dd>
                  {f.sub && <dd className="mt-1 text-sm text-slate tabular">{f.sub}</dd>}
                </div>
              ))}
            </dl>
          ) : (
            <div className="rounded-[2px] border border-dashed border-ink/25 p-6">
              <StatusChip status="placeholder" />
              <p className="mt-3 text-sm leading-relaxed text-ink/75">
                Ukuran, jumlah kamar, dan denah belum tersedia. Website tidak menampilkan angka sebelum disediakan pemilik proyek.
              </p>
            </div>
          )}
          {residence.conceptNote && <ConceptNotice>{residence.conceptNote}</ConceptNotice>}
          <div>
            <p className="eyebrow mb-3 text-bronze-text">Fitur utama</p>
            <ul className="flex flex-wrap gap-2">
              {residence.features.map((f) => (
                <li key={f} className="rounded-full border border-ink/15 px-3 py-1.5 text-sm">
                  {f}
                </li>
              ))}
            </ul>
          </div>
          {district && (
            <Link href={`/estate/districts/${district.slug}`} className="group flex items-center justify-between border-t hairline pt-5 text-sm">
              <span>
                <span className="eyebrow block text-slate">Distrik</span>
                <span className="display text-2xl">{district.name}</span>
              </span>
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          )}
        </div>
      </section>

      {residence.hasExplorer && (
        <section id="jelajah" className="scroll-mt-20 border-t hairline bg-limestone-soft/40 py-16 md:py-24">
          <div className="container-wide">
            <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <SectionHeading
                eyebrow="Architecture · 3D & denah"
                title="Masuki rumah, lantai demi lantai"
                intro="Putar model, pilih Lantai 1 atau Lantai 2, lalu klik sebuah ruang. Ruang yang sama disorot pada denah 2D di bawahnya."
              />
              <Link
                href="/residences/private-villa/explore"
                className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-[2px] border border-ink/30 px-4 text-sm font-semibold hover:bg-paper md:self-end"
              >
                <Box className="h-4 w-4" aria-hidden /> Mode layar penuh
              </Link>
            </div>
            <VillaExplorer initialFloor={str(sp.lantai)} initialRoom={str(sp.ruang)} />
          </div>
        </section>
      )}

      {gallery.length > 0 && (
        <section className="container-wide py-16 md:py-24">
          <SectionHeading eyebrow="Galeri" title="Visualisasi Private Villa" />
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {gallery.map((g, i) => (
              <Reveal as="li" key={g.id} delay={(i % 3) * 0.06}>
                <Link href={`/gallery?foto=${g.id}`} className="group block">
                  <Figure asset={g.image} ratio="4 / 3" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
                  <p className="mt-3 text-sm font-semibold">{g.title}</p>
                  <p className="text-sm text-slate">{g.caption}</p>
                </Link>
              </Reveal>
            ))}
          </ul>
        </section>
      )}

      <InquiryCta interest={residence.category} />
    </>
  );
}
