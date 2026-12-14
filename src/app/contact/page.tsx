import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { ConceptNotice } from "@/components/ui/ConceptNotice";
import { InquiryForm } from "@/features/contact/InquiryForm";

export const metadata: Metadata = {
  title: "Private Inquiry",
  description: "Sampaikan minat Anda terhadap konsep Serenity Hills. Formulir saat ini berjalan dalam mode demo.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const minat = Array.isArray(sp.minat) ? sp.minat[0] : sp.minat;
  return (
    <>
      <PageIntro eyebrow="Private Inquiry" title="Sampaikan minat Anda" crumbs={[{ href: "/", label: "Beranda" }, { label: "Contact" }]} intro={<p>Kami hanya meminta data yang diperlukan untuk menanggapi minat Anda.</p>} />
      <section className="container-wide grid gap-12 py-14 md:py-20 lg:grid-cols-12">
        <div className="lg:col-span-7"><InquiryForm initialInterest={minat ?? null} /></div>
        <aside className="flex flex-col gap-6 lg:col-span-4 lg:col-start-9">
          <div className="rounded-[2px] border hairline bg-paper p-6">
            <p className="eyebrow text-bronze-text">Kontak resmi</p>
            <p className="display mt-3 text-3xl">Belum tersedia</p>
            <p className="mt-2 text-sm leading-relaxed text-ink/75">Alamat, nomor telepon, email, dan akun media sosial resmi belum dikonfirmasi pemilik proyek, sehingga tidak ditampilkan.</p>
          </div>
          <div className="rounded-[2px] border hairline bg-paper p-6 text-sm leading-relaxed text-ink/75">
            <p className="eyebrow mb-3 text-bronze-text">Data yang diminta</p>
            <ul className="space-y-2">
              <li><strong>Nama</strong> — untuk menyapa Anda.</li>
              <li><strong>Email atau WhatsApp</strong> — satu saluran untuk membalas.</li>
              <li><strong>Minat</strong> — agar informasi yang dikirim relevan.</li>
              <li><strong>Pesan</strong> — opsional.</li>
            </ul>
          </div>
          <ConceptNotice>Tidak ada data yang dikirim atau disimpan selama mode demo aktif.</ConceptNotice>
        </aside>
      </section>
    </>
  );
}
