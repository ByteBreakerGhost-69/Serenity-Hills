import type { Metadata } from "next";
import { GALLERY } from "@/content/gallery";
import { PageIntro } from "@/components/ui/PageIntro";
import { Figure } from "@/components/ui/Figure";
import { LinkButton } from "@/components/ui/Button";
import { ConceptNotice } from "@/components/ui/ConceptNotice";
import { Reveal } from "@/components/ui/Reveal";
import { InquiryCta } from "@/components/ui/InquiryCta";

export const metadata: Metadata = {
  title: "Lifestyle",
  description: "Arah konsep lanskap, rekreasi, dan keberlanjutan Serenity Hills — ruang hijau, air, dan kehidupan sehari-hari yang tenang.",
  alternates: { canonical: "/lifestyle" },
};

const img = (id: string) => GALLERY.find((g) => g.id === id)!.image;

const SECTIONS = [
  {
    id: "landscape",
    eyebrow: "Landscape",
    title: "Kanopi, air, dan jalur teduh",
    image: "villa-garden",
    body: [
      "Konsep lanskap menempatkan pohon peneduh di sepanjang jalan lingkungan dan batas kavling, sehingga pejalan kaki selalu memiliki naungan.",
      "Central Park dan danau retensi menjadi titik orientasi kawasan. Vegetasi di visualisasi bersifat ilustratif; pemilihan spesies menunggu kajian tapak.",
    ],
  },
  {
    id: "recreation",
    eyebrow: "Recreation",
    title: "Rekreasi dalam jarak berjalan kaki",
    image: "estate-park",
    body: [
      "Clubhouse, lapangan olahraga, jalur jogging, dan taman saku direncanakan tersebar agar dapat dicapai dari setiap distrik.",
      "Semua fasilitas berstatus rencana konsep dan belum beroperasi.",
    ],
  },
  {
    id: "sustainability",
    eyebrow: "Sustainability",
    title: "Arah keberlanjutan — bukan klaim",
    image: "estate-aerial",
    body: [
      "Arah desain mencakup ruang terbuka hijau & air yang luas dalam komposisi lahan, danau retensi sebagai bagian pengelolaan air hujan, serta jalur pejalan kaki yang mengurangi ketergantungan pada kendaraan di dalam kawasan.",
      "Website ini tidak mengklaim sertifikasi, kinerja energi, atau dampak lingkungan tertentu. Target terukur hanya akan ditampilkan setelah kajian profesional dan persetujuan pemilik proyek.",
    ],
  },
];

export default function LifestylePage() {
  return (
    <>
      <PageIntro
        eyebrow="Gaya hidup"
        title="Kehidupan yang tenang dirancang dari luar ke dalam"
        crumbs={[{ href: "/", label: "Beranda" }, { label: "Lifestyle" }]}
        intro={<p>Lanskap, rekreasi, dan arah keberlanjutan dalam konsep Serenity Hills.</p>}
        aside={
          <nav aria-label="Bagian halaman" className="flex flex-wrap gap-2 md:justify-end">
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="inline-flex min-h-10 items-center rounded-full border border-ink/20 px-4 text-sm hover:bg-paper">{s.eyebrow}</a>
            ))}
          </nav>
        }
      />
      {SECTIONS.map((s, i) => (
        <section key={s.id} id={s.id} className={`scroll-mt-20 py-16 md:py-24 ${i % 2 ? "bg-paper" : ""}`}>
          <div className="container-wide grid gap-10 lg:grid-cols-12 lg:items-center">
            <Reveal className={`lg:col-span-7 ${i % 2 ? "lg:order-2" : ""}`}>
              <Figure asset={img(s.image)} sizes="(min-width: 1024px) 58vw, 100vw" />
            </Reveal>
            <Reveal delay={0.1} className={`lg:col-span-5 ${i % 2 ? "lg:order-1" : ""}`}>
              <p className="eyebrow mb-4 text-bronze-text">{s.eyebrow}</p>
              <h2 className="display text-4xl md:text-5xl">{s.title}</h2>
              <div className="prose-estate mt-6">{s.body.map((p) => <p key={p}>{p}</p>)}</div>
              {s.id === "sustainability" && <ConceptNotice className="mt-6">Arah desain konseptual — bukan komitmen kinerja.</ConceptNotice>}
              {s.id === "recreation" && <div className="mt-8"><LinkButton href="/estate/amenities" variant="secondary" arrow>Lihat fasilitas</LinkButton></div>}
            </Reveal>
          </div>
        </section>
      ))}
      <InquiryCta />
    </>
  );
}
