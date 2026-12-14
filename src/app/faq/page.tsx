import type { Metadata } from "next";
import { FAQ } from "@/content/site";
import { PageIntro } from "@/components/ui/PageIntro";
import { InquiryCta } from "@/components/ui/InquiryCta";
import { FaqAccordion } from "@/features/faq/FaqAccordion";

export const metadata: Metadata = { title: "FAQ", description: "Pertanyaan umum tentang konsep Serenity Hills, Private Villa, data, dan formulir minat.", alternates: { canonical: "/faq" } };

export default function FaqPage() {
  return (
    <>
      <PageIntro eyebrow="FAQ" title="Pertanyaan umum" crumbs={[{ href: "/", label: "Beranda" }, { label: "FAQ" }]} intro={<p>Jawaban berdasarkan informasi yang diketahui. Hal yang belum dikonfirmasi dinyatakan apa adanya.</p>} />
      <section className="container-wide py-12 md:py-20"><FaqAccordion items={FAQ} /></section>
      <InquiryCta />
    </>
  );
}
