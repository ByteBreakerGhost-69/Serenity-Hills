import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { InquiryCta } from "@/components/ui/InquiryCta";
import { ResidenceCatalog } from "@/features/residences/ResidenceCatalog";
import { RESIDENCE_CATEGORY_META } from "@/content/residences";

const meta = RESIDENCE_CATEGORY_META["apartment"];

export const metadata: Metadata = {
  title: `${meta.plural} · Residences`,
  description: meta.intro,
  alternates: { canonical: meta.route },
};

export default function CategoryPage() {
  return (
    <>
      <PageIntro
        eyebrow="Residences"
        title={meta.plural}
        crumbs={[{ href: "/", label: "Beranda" }, { href: "/residences", label: "Residences" }, { label: meta.plural }]}
        intro={<p>{meta.intro}</p>}
      />
      <section className="container-wide py-14 md:py-20"><ResidenceCatalog initialCategory="apartment" /></section>
      <InquiryCta interest="apartment" />
    </>
  );
}
