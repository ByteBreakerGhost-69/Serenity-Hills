import { LinkButton } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="drafting-grid flex min-h-[80vh] items-center pt-24">
      <div className="container-wide">
        <p className="eyebrow text-bronze-text">404</p>
        <h1 className="display mt-4 text-6xl md:text-7xl">Halaman tidak ditemukan</h1>
        <p className="mt-5 max-w-lg text-ink/75">Alamat ini tidak ada di peta Serenity Hills. Kembali ke beranda atau jelajahi masterplan.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <LinkButton href="/" arrow>Beranda</LinkButton>
          <LinkButton href="/estate/masterplan" variant="secondary">Masterplan</LinkButton>
        </div>
      </div>
    </section>
  );
}
