import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AMENITIES, AMENITY_CATEGORY_LABEL, DISTRICTS, ESTATE } from "@/content/estate";
import { RESIDENCES } from "@/content/residences";
import { GALLERY } from "@/content/gallery";
import { LinkButton } from "@/components/ui/Button";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Figure } from "@/components/ui/Figure";
import { ParallaxFigure } from "@/components/ui/ParallaxFigure";
import { CountUp } from "@/components/ui/CountUp";
import { Reveal } from "@/components/ui/Reveal";
import { InquiryCta } from "@/components/ui/InquiryCta";
import { LandUseBar } from "@/components/ui/LandUseBar";
import { HeroSequence } from "@/features/home/HeroSequence";
import { formatMeasurement } from "@/lib/format";

const img = (id: string) => GALLERY.find((g) => g.id === id)!.image;

const JOURNEY = [
  { n: "01", title: "Kawasan", text: "Pahami hubungan antar-distrik di masterplan 2D atau model massing 3D.", href: "/estate/masterplan" },
  { n: "02", title: "Distrik", text: "Pilih Villa Enclave, Garden Townhouses, atau The Residences.", href: "/estate/districts/villa-enclave" },
  { n: "03", title: "Villa", text: "Putar Private Villa, buka potongan lantai, dan pilih ruang.", href: "/residences/private-villa#jelajah" },
  { n: "04", title: "Denah", text: "Baca denah Lantai 1 dan 2 yang tersinkron dengan model.", href: "/residences/private-villa?lantai=1#jelajah" },
];

export default function HomePage() {
  const villa = RESIDENCES[0];
  const highlights = AMENITIES.filter((a) => ["clubhouse", "central-park", "lake-promenade", "the-avenue"].includes(a.id));

  return (
    <>
      {/* ───── Hero ───── */}
      <HeroSequence>
          <div className="max-w-4xl">
            <h1 data-animate="lines" className="display text-[3.4rem] leading-[0.95] sm:text-7xl md:text-[6.5rem]">Serenity Hills</h1>
            <p className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-paper/80">
              Sebuah konsep kawasan hunian tropis — villa, townhouse, dan hunian mid-rise di antara taman, danau, dan kanopi pohon.
              Jelajahi kawasannya sebelum ia berdiri.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <LinkButton href="/estate/masterplan" variant="light" arrow className="bg-paper !text-ink hover:!bg-limestone">
                Jelajahi Kawasan
              </LinkButton>
              <LinkButton href="/residences" variant="light">
                Lihat Hunian
              </LinkButton>
            </div>
            {/* Satu-satunya notice status di beranda (pasangannya di footer). */}
            <p className="mt-8 flex max-w-xl items-start gap-2 text-sm leading-relaxed text-paper/65">
              <span aria-hidden className="mt-[0.45em] h-1.5 w-1.5 shrink-0 rounded-full bg-limestone" />
              Konsep pengembangan. Visual adalah render real-time ilustratif; angka dan fasilitas belum final.
            </p>
          </div>
      </HeroSequence>

      {/* ───── Proposisi ───── */}
      <section className="container-wide grid gap-12 py-20 md:grid-cols-12 md:py-32">
        <Reveal className="md:col-span-7">
          <p className="eyebrow measure mb-6 text-bronze-text">Gagasan</p>
          <p data-animate="lines" className="display text-[2.2rem] leading-[1.12] sm:text-5xl md:text-[3.4rem]">
            Rumah yang tenang dimulai dari kawasan yang dirancang dengan sabar — jalan yang teduh, air yang dekat, dan ruang
            hijau yang tidak pernah terasa jauh.
          </p>
        </Reveal>
        <Reveal delay={0.1} className="flex flex-col justify-end gap-6 md:col-span-4 md:col-start-9">
          <p className="leading-relaxed text-ink/75">{ESTATE.tagline}</p>
          <ul className="divide-y hairline border-y hairline text-sm">
            {[
              ["Lanskap lebih dulu", "Central Park dan danau menjadi pusat kawasan."],
              ["Kepadatan bertingkat", "Villa di dataran tinggi, townhouse di sekitar taman, mid-rise dekat gerbang."],
              ["Jujur terhadap data", "Setiap angka diberi status konsep atau ilustratif."],
            ].map(([t, d]) => (
              <li key={t} className="py-4">
                <p className="font-semibold">{t}</p>
                <p className="mt-1 text-ink/70">{d}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* ───── Kawasan ───── */}
      <section className="on-dark bg-ink py-20 text-paper md:py-32">
        <div className="container-wide">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <SectionHeading
              tone="dark"
              eyebrow="Kawasan"
              title="Sepuluh distrik, satu lanskap"
              intro="Masterplan konseptual menyusun hunian, fasilitas, dan ruang hijau di sekitar Central Park. Pilih distrik untuk melihat karakter dan hunian di dalamnya."
            />
            <LinkButton href="/estate/masterplan" variant="light" arrow className="shrink-0 self-start md:self-end">
              Buka masterplan
            </LinkButton>
          </div>

          <div className="mt-14 grid gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-8">
              <Link href="/estate/masterplan?mode=3d" className="group block">
                <ParallaxFigure asset={img("estate-aerial")} sizes="(min-width: 1024px) 66vw, 100vw" />
              </Link>
            </Reveal>
            <Reveal delay={0.1} className="flex flex-col gap-8 lg:col-span-4">
              <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[2px] bg-paper/10">
                {[
                  ["Luas indikatif", formatMeasurement(ESTATE.siteArea)],
                  ["Unit indikatif", formatMeasurement(ESTATE.unitEstimate)],
                  ["Distrik konsep", String(DISTRICTS.length)],
                  ["Titik fasilitas", String(AMENITIES.length)],
                ].map(([k, v]) => (
                  <div key={k} className="bg-ink p-5">
                    <dt className="text-xs text-paper/60">{k}</dt>
                    <dd className="display mt-2 whitespace-nowrap text-3xl tabular xl:text-4xl">
                      <CountUp value={v} />
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="text-xs leading-relaxed text-paper/60">
                Angka dari studi konsep awal. Bukan hasil survei lahan, masterplan resmi, atau komitmen pengembangan.
              </p>
              <ul className="flex flex-wrap gap-2">
                {DISTRICTS.slice(0, 6).map((d) => (
                  <li key={d.id}>
                    <Link href={`/estate/masterplan?distrik=${d.slug}`} className="inline-flex min-h-9 items-center rounded-full border border-paper/25 px-3 text-xs font-semibold hover:bg-paper hover:text-ink">
                      {d.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
          <Reveal className="mt-16">
            <LandUseBar tone="dark" />
          </Reveal>
        </div>
      </section>

      {/* ───── Featured villa ───── */}
      <section className="container-wide grid gap-12 py-20 md:py-32 lg:grid-cols-12 lg:items-center">
        <Reveal className="lg:col-span-7">
          <Link href={`/residences/${villa.slug}`} className="group block">
            <ParallaxFigure asset={villa.poster} sizes="(min-width: 1024px) 58vw, 100vw" />
          </Link>
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-5">
          <p className="eyebrow measure mb-4 text-bronze-text">Hunian unggulan · Villa Enclave</p>
          <h2 data-animate="lines" className="display text-5xl md:text-6xl">{villa.name}</h2>
          <p className="mt-5 leading-relaxed text-ink/75">{villa.summary}</p>
          <dl className="mt-8 grid grid-cols-3 gap-px overflow-hidden rounded-[2px] border hairline bg-line text-center">
            {[
              ["Lahan", "30 × 40 m"],
              ["Bangunan", villa.buildingArea ? formatMeasurement(villa.buildingArea) : "—"],
              ["Lantai", String(villa.floors)],
            ].map(([k, v]) => (
              <div key={k} className="bg-paper px-3 py-4">
                <dt className="text-xs text-slate">{k}</dt>
                <dd className="display mt-1 text-2xl tabular">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 text-xs text-slate">Sesuai label blueprint referensi · visualisasi konseptual.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <LinkButton href={`/residences/${villa.slug}#jelajah`} arrow>
              Jelajahi villa 3D
            </LinkButton>
            <LinkButton href={`/residences/${villa.slug}`} variant="secondary">
              Detail hunian
            </LinkButton>
          </div>
        </Reveal>
      </section>

      {/* ───── Cara menjelajah ───── */}
      {/* Rute menjelajah: satu garis ukur dari kawasan sampai denah, bukan empat kartu sejajar. */}
      <section className="container-wide pb-20 md:pb-28">
        <h2 data-animate="lines" className="display text-3xl md:text-4xl">Dari kawasan ke denah, empat langkah</h2>
        <ol className="relative mt-10 grid gap-8 md:grid-cols-4 md:gap-6">
          <span aria-hidden data-animate="draw" className="absolute left-0 right-0 top-[0.45rem] hidden h-px bg-ink/25 md:block" />
          {JOURNEY.map((j, i) => (
            <Reveal as="li" key={j.n} delay={i * 0.08} className="relative">
              <Link href={j.href} className="group flex h-full flex-col gap-2 border-l hairline pl-4 md:border-l-0 md:pl-0 md:pt-8">
                <span aria-hidden className="absolute left-0 top-0 hidden h-4 w-px bg-ink/60 md:block" />
                <span className="font-mono text-xs text-bronze-text tabular">{j.n}</span>
                <span className="display flex items-center gap-2 text-3xl">
                  {j.title}
                  <ArrowRight className="h-5 w-5 text-bronze-text transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
                </span>
                <span className="max-w-[18rem] text-sm leading-relaxed text-ink/70">{j.text}</span>
              </Link>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* ───── Fasilitas & lanskap ───── */}
      <section className="container-wide py-20 md:py-32">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading eyebrow="Gaya hidup" title="Hidup di antara taman, air, dan kanopi" intro="Fasilitas berikut adalah bagian dari rencana konsep dan belum dibangun maupun beroperasi." />
          <LinkButton href="/estate/amenities" variant="secondary" arrow className="shrink-0 self-start md:self-end">
            Semua fasilitas
          </LinkButton>
        </div>
        <div className="mt-14 grid gap-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <Figure asset={img("estate-park")} sizes="(min-width: 1024px) 50vw, 100vw" />
          </Reveal>
          <ul className="grid gap-px self-stretch overflow-hidden rounded-[2px] border hairline bg-line sm:grid-cols-2 lg:col-span-6">
            {highlights.map((a, i) => (
              <Reveal as="li" key={a.id} delay={i * 0.05} className="flex flex-col justify-between gap-6 bg-paper p-6">
                <div>
                  <p className="eyebrow text-slate">{AMENITY_CATEGORY_LABEL[a.category]}</p>
                  <h3 className="display mt-2 text-3xl">{a.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/70">{a.description}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ───── Editorial lanskap ───── */}
      <section className="relative">
        <div className="container-wide grid gap-10 pb-20 md:pb-32 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-5 lg:pb-10">
            <p className="eyebrow measure mb-4 text-bronze-text">Lanskap</p>
            <h2 data-animate="lines" className="display text-4xl md:text-5xl">Taman yang tumbuh bersama rumah</h2>
            <p className="mt-5 leading-relaxed text-ink/75">
              Setiap kavling villa dibingkai pohon peneduh, palem, dan semak berlapis. Di tingkat kawasan, koridor hijau
              menghubungkan distrik menuju taman pusat. Vegetasi dalam visualisasi bersifat ilustratif; spesies akan disesuaikan
              dengan kondisi tapak.
            </p>
            <div className="mt-8">
              <LinkButton href="/lifestyle" variant="secondary" arrow>
                Lanskap & keberlanjutan
              </LinkButton>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-7">
            <ParallaxFigure asset={img("villa-garden")} sizes="(min-width: 1024px) 58vw, 100vw" />
          </Reveal>
        </div>
      </section>

      <InquiryCta />
    </>
  );
}
