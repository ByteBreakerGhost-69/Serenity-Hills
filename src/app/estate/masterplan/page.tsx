import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ConceptNotice } from "@/components/ui/ConceptNotice";
import { InquiryCta } from "@/components/ui/InquiryCta";
import { ESTATE } from "@/content/estate";
import { MasterplanExplorer } from "@/features/masterplan/MasterplanExplorer";

export const metadata: Metadata = {
  title: "Masterplan Interaktif",
  description:
    "Jelajahi masterplan konseptual Serenity Hills: Villa Enclave, Garden Townhouses, The Residences, Central Park, clubhouse, dan koridor retail — dalam denah 2D atau kawasan 3D.",
  alternates: { canonical: "/estate/masterplan" },
};

export default async function MasterplanPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? null;
  return (
    <>
      <section className="pt-24 md:pt-28">
        <div className="container-wide pb-8">
          <Breadcrumbs items={[{ href: "/", label: "Beranda" }, { href: "/estate", label: "The Estate" }, { label: "Masterplan" }]} />
          <div className="mt-6 grid gap-6 md:grid-cols-12 md:items-end">
            <div className="md:col-span-7">
              <p className="eyebrow mb-3 text-bronze-text">Explore the Estate</p>
              <h1 className="display text-5xl md:text-6xl">Masterplan interaktif</h1>
            </div>
            <div className="md:col-span-5">
              <ConceptNotice>
                <strong>Rencana konsep.</strong> {ESTATE.statusNote}
              </ConceptNotice>
            </div>
          </div>
        </div>
      </section>
      <section className="container-wide pb-20">
        <MasterplanExplorer initialDistrict={one(sp.distrik)} initialMode={one(sp.mode)} />
      </section>
      <InquiryCta />
    </>
  );
}
