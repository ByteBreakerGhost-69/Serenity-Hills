import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { ConceptNotice } from "@/components/ui/ConceptNotice";
import { GalleryGrid } from "@/features/gallery/GalleryGrid";

export const metadata: Metadata = {
  title: "Galeri",
  description: "Visualisasi konseptual Serenity Hills: eksterior dan potongan Private Villa, lanskap, massing kawasan, dan blueprint referensi.",
  alternates: { canonical: "/gallery" },
};

export default async function GalleryPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const foto = Array.isArray(sp.foto) ? sp.foto[0] : sp.foto;
  return (
    <>
      <PageIntro
        eyebrow="Gallery"
        title="Visualisasi Serenity Hills"
        crumbs={[{ href: "/", label: "Beranda" }, { label: "Galeri" }]}
        intro={<p>Semua gambar adalah render real-time dari model konseptual yang dibuat khusus untuk proyek ini, ditambah blueprint referensi dari pemilik. Bukan foto kondisi nyata.</p>}
        aside={<ConceptNotice>Tidak ada foto stok atau aset pihak ketiga. Sumber dan lisensi tercantum di setiap gambar.</ConceptNotice>}
      />
      <section className="container-wide py-14 md:py-20"><GalleryGrid initialPhoto={foto ?? null} /></section>
    </>
  );
}
