import type { Metadata } from "next";
import Link from "next/link";
import { AMENITIES, AMENITY_CATEGORY_LABEL, getDistrict } from "@/content/estate";
import type { AmenityCategory } from "@/content/types";
import { PageIntro } from "@/components/ui/PageIntro";
import { StatusChip } from "@/components/ui/StatusChip";
import { ConceptNotice } from "@/components/ui/ConceptNotice";
import { Reveal } from "@/components/ui/Reveal";
import { InquiryCta } from "@/components/ui/InquiryCta";

export const metadata: Metadata = {
  title: "Fasilitas",
  description: "Rencana konsep fasilitas Serenity Hills: clubhouse, olahraga, taman, retail, serta cadangan lahan pendidikan, kesehatan, dan ibadah.",
  alternates: { canonical: "/estate/amenities" },
};

const ORDER: AmenityCategory[] = ["clubhouse", "sports", "park", "retail", "education", "health", "worship", "circulation"];

export default function AmenitiesPage() {
  const groups = ORDER.map((c) => ({ c, items: AMENITIES.filter((a) => a.category === c) })).filter((g) => g.items.length);
  return (
    <>
      <PageIntro
        eyebrow="Amenities · rencana konsep"
        title="Fasilitas kawasan"
        crumbs={[{ href: "/", label: "Beranda" }, { href: "/estate", label: "The Estate" }, { label: "Fasilitas" }]}
        intro={<p>Seluruh fasilitas di bawah adalah rencana konsep: belum dibangun, belum beroperasi, dan jenis layanan maupun operatornya belum ditentukan.</p>}
      />
      <div className="container-wide grid gap-10 py-16 md:py-24 lg:grid-cols-12">
        <nav aria-label="Kategori fasilitas" className="lg:col-span-3">
          <div className="lg:sticky lg:top-28">
            <p className="eyebrow mb-3 text-bronze-text">Kategori</p>
            <ul className="flex flex-wrap gap-2 lg:flex-col lg:gap-1">
              {groups.map((g) => (
                <li key={g.c}>
                  <a href={`#${g.c}`} className="inline-flex min-h-10 items-center rounded-full border border-ink/15 px-3 text-sm hover:bg-paper lg:w-full lg:rounded-[2px] lg:border-0 lg:px-2">
                    {AMENITY_CATEGORY_LABEL[g.c]} <span className="ml-2 text-xs text-slate">{g.items.length}</span>
                  </a>
                </li>
              ))}
            </ul>
            <ConceptNotice className="mt-6">Status &ldquo;Rencana konsep&rdquo; berarti fasilitas belum ada. Website tidak menampilkannya sebagai layanan aktif.</ConceptNotice>
          </div>
        </nav>
        <div className="flex flex-col gap-14 lg:col-span-9">
          {groups.map((g) => (
            <section key={g.c} id={g.c} className="scroll-mt-28" aria-labelledby={`h-${g.c}`}>
              <h2 id={`h-${g.c}`} className="display border-b hairline pb-3 text-4xl">{AMENITY_CATEGORY_LABEL[g.c]}</h2>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {g.items.map((a, i) => {
                  const d = getDistrict(a.districtId);
                  return (
                    <Reveal as="li" key={a.id} delay={(i % 2) * 0.05} className="flex flex-col gap-4 rounded-[2px] border hairline bg-paper p-6">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="display text-3xl">{a.name}</h3>
                        <StatusChip status={a.status} />
                      </div>
                      <p className="text-sm leading-relaxed text-ink/75">{a.description}</p>
                      <p className="text-xs text-slate">Status operasional: {a.operationalStatus === "unknown" ? "belum ditentukan" : "belum beroperasi (konsep)"}</p>
                      {d && (
                        <Link href={`/estate/masterplan?distrik=${d.slug}`} className="mt-auto text-sm font-semibold underline-offset-4 hover:underline">
                          Lihat di masterplan · {d.name} →
                        </Link>
                      )}
                    </Reveal>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
      <InquiryCta />
    </>
  );
}
