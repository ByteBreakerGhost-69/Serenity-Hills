import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { InquiryCta } from "@/components/ui/InquiryCta";
import { ConceptNotice } from "@/components/ui/ConceptNotice";
import { ResidenceCatalog } from "@/features/residences/ResidenceCatalog";

export const metadata: Metadata = {
  title: "Residences",
  description: "Tipe hunian konsep Serenity Hills: Private Villa, Garden Townhouse, dan apartemen The Residences.",
  alternates: { canonical: "/residences" },
};

export default function ResidencesPage() {
  return (
    <>
      <PageIntro
        eyebrow="Residences"
        title="Tiga cara tinggal di Serenity Hills"
        crumbs={[{ href: "/", label: "Beranda" }, { label: "Residences" }]}
        intro={<p>Villa, townhouse, dan hunian mid-rise dalam satu lanskap. Harga, stok, dan ketersediaan unit tidak ditampilkan karena belum ditetapkan.</p>}
        aside={<ConceptNotice>Hanya Private Villa yang memiliki blueprint referensi. Tipe lain masih berupa arah konsep.</ConceptNotice>}
      />
      <section className="container-wide py-14 md:py-20"><ResidenceCatalog /></section>
      <InquiryCta />
    </>
  );
}
