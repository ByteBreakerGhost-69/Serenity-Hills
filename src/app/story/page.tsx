import type { Metadata } from "next";
import { GALLERY } from "@/content/gallery";
import { PageIntro } from "@/components/ui/PageIntro";
import { Figure } from "@/components/ui/Figure";
import { StatusChip } from "@/components/ui/StatusChip";
import { Reveal } from "@/components/ui/Reveal";
import { InquiryCta } from "@/components/ui/InquiryCta";

export const metadata: Metadata = { title: "Our Story", description: "Visi dan pendekatan desain Serenity Hills, serta status proyek saat ini.", alternates: { canonical: "/story" } };

const PRINCIPLES = [
  ["Sense of place before sales pressure", "Pengunjung perlu merasakan tempatnya lebih dulu — suasana, skala, dan lanskap — sebelum diajak memutuskan."],
  ["Spatial clarity before decoration", "Masterplan, denah, dan model 3D dibuat agar hubungan ruang mudah dipahami, bukan sekadar indah."],
  ["Detail before gimmick", "Material, cahaya, dan tipografi yang tenang. Animasi hanya bila membantu orientasi."],
  ["Confidence without fabricated claims", "Setiap angka dan visual diberi status. Yang belum diketahui, disebut belum diketahui."],
];

const STATUS_ROWS = [
  ["Konsep kawasan & komposisi lahan", "concept"],
  ["Blueprint Private Villa", "illustrative"],
  ["Model 3D & denah interaktif", "illustrative"],
  ["Identitas pengembang", "placeholder"],
  ["Lokasi & alamat", "placeholder"],
  ["Harga, stok, dan perizinan", "placeholder"],
] as const;

export default function StoryPage() {
  return (
    <>
      <PageIntro
        eyebrow="Our Story"
        title="Merasakan tempatnya sebelum ia berdiri"
        crumbs={[{ href: "/", label: "Beranda" }, { label: "Our Story" }]}
        intro={<p>Serenity Hills adalah gagasan tentang kawasan hunian tropis yang tenang, terencana, dan hijau. Website ini adalah cara untuk menjelajahinya secara jujur — sebagai konsep.</p>}
      />
      <section className="container-wide grid gap-12 py-16 md:py-24 lg:grid-cols-12">
        <Reveal className="lg:col-span-6"><Figure asset={GALLERY.find((g) => g.id === "villa-dusk")!.image} sizes="(min-width: 1024px) 50vw, 100vw" /></Reveal>
        <Reveal delay={0.1} className="lg:col-span-5 lg:col-start-8">
          <p className="eyebrow mb-4 text-bronze-text">Visi</p>
          <p className="display text-4xl leading-tight">&ldquo;Biarkan pengunjung merasa telah tiba di Serenity Hills sebelum mereka berkunjung.&rdquo;</p>
          <div className="prose-estate mt-8">
            <p>Kawasan disusun dari lanskap ke dalam: taman pusat dan danau lebih dulu, lalu distrik hunian dengan kepadatan yang meningkat ke arah gerbang.</p>
            <p>Private Villa menjadi rumah referensi pertama — direkonstruksi dari blueprint konsep menjadi model yang dapat dijelajahi ruang demi ruang.</p>
          </div>
        </Reveal>
      </section>
      <section className="border-y hairline bg-paper py-16 md:py-24">
        <div className="container-wide">
          <h2 className="display text-4xl md:text-5xl">Prinsip desain</h2>
          <ol className="mt-10 grid gap-px overflow-hidden rounded-[2px] border hairline bg-line md:grid-cols-2">
            {PRINCIPLES.map(([t, d], i) => (
              <li key={t} className="bg-paper p-8">
                <span className="text-xs font-semibold tracking-[0.2em] text-bronze-text tabular">0{i + 1}</span>
                <p className="display mt-3 text-3xl">{t}</p>
                <p className="mt-3 text-sm leading-relaxed text-ink/75">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="container-wide py-16 md:py-24">
        <h2 className="display text-4xl md:text-5xl">Status proyek</h2>
        <p className="mt-4 max-w-2xl text-ink/75">Informasi berikut akan diperbarui setelah dikonfirmasi pemilik proyek. Identitas dan sejarah perusahaan pengembang sengaja tidak ditampilkan.</p>
        <table className="mt-8 w-full max-w-3xl text-left text-sm">
          <caption className="sr-only">Status informasi proyek</caption>
          <thead><tr className="border-b hairline text-xs uppercase tracking-wider text-slate"><th scope="col" className="py-3 font-semibold">Informasi</th><th scope="col" className="py-3 font-semibold">Status</th></tr></thead>
          <tbody>
            {STATUS_ROWS.map(([label, status]) => (
              <tr key={label} className="border-b hairline"><td className="py-4 pr-4">{label}</td><td className="py-4"><StatusChip status={status} /></td></tr>
            ))}
          </tbody>
        </table>
      </section>
      <InquiryCta />
    </>
  );
}
