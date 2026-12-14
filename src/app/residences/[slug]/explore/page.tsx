import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { RESIDENCES, getResidence } from "@/content/residences";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { VillaExplorer } from "@/features/villa/VillaExplorer";

export function generateStaticParams() {
  return RESIDENCES.filter((r) => r.hasExplorer).map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const r = getResidence(slug);
  return { title: r ? `Jelajah 3D · ${r.name}` : "Tidak ditemukan", alternates: { canonical: `/residences/${slug}/explore` } };
}

export default async function ExplorePage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { slug } = await params;
  const sp = await searchParams;
  const r = getResidence(slug);
  if (!r || !r.hasExplorer) notFound();
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? null;
  return (
    <section className="container-wide pb-16 pt-24 md:pt-28">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Breadcrumbs items={[{ href: "/", label: "Beranda" }, { href: "/residences", label: "Residences" }, { href: `/residences/${r.slug}`, label: r.name }, { label: "Jelajah 3D" }]} />
          <h1 className="display mt-3 text-4xl md:text-5xl">{r.name} — jelajah 3D</h1>
        </div>
        <Link href={`/residences/${r.slug}`} className="inline-flex min-h-11 items-center gap-2 rounded-[2px] border border-ink/25 px-4 text-sm font-semibold hover:bg-paper">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Kembali ke detail hunian
        </Link>
      </div>
      <VillaExplorer variant="full" initialFloor={one(sp.lantai)} initialRoom={one(sp.ruang)} />
    </section>
  );
}
