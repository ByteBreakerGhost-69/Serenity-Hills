import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { ConceptNotice } from "@/components/ui/ConceptNotice";

export const metadata: Metadata = { title: "Catatan Privasi", description: "Bagaimana website konsep Serenity Hills memperlakukan data pengunjung.", alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  return (
    <>
      <PageIntro eyebrow="Privasi" title="Catatan privasi (draf)" crumbs={[{ href: "/", label: "Beranda" }, { label: "Privasi" }]} />
      <section className="container-text prose-estate py-14 md:py-20">
        <ConceptNotice className="mb-8">Draf teknis untuk versi konsep. Kebijakan privasi resmi harus ditinjau dan disetujui pemilik proyek serta penasihat hukum sebelum peluncuran publik.</ConceptNotice>
        <h2 className="display mb-3 text-3xl">Data yang dikumpulkan</h2>
        <p>Formulir minat meminta nama, satu saluran kontak (email atau WhatsApp), kategori minat, dan pesan opsional. Website tidak meminta dokumen identitas, alamat rumah, atau data pembayaran.</p>
        <h2 className="display mb-3 mt-10 text-3xl">Status saat ini: mode demo</h2>
        <p>Isian formulir divalidasi di browser dan di server, kemudian dibuang. Data tidak dikirim ke email, CRM, WhatsApp, maupun pihak ketiga, dan tidak disimpan di basis data atau log.</p>
        <h2 className="display mb-3 mt-10 text-3xl">Analitik & cookie</h2>
        <p>Website ini tidak memasang analitik, piksel iklan, atau cookie pelacak.</p>
        <h2 className="display mb-3 mt-10 text-3xl">Yang akan ditetapkan sebelum peluncuran</h2>
        <p>Penerima data, tujuan penggunaan, masa penyimpanan, cara meminta akses/koreksi/penghapusan, dan dasar hukum pemrosesan — sesuai ketentuan yang berlaku dan persetujuan pemilik proyek.</p>
      </section>
    </>
  );
}
