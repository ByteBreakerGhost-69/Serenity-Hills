import type { ContentStatus, FaqItem } from "./types";

// Urutan: variabel eksplisit → domain produksi Vercel (otomatis saat build) → lokal.
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000");

export const NAV_ITEMS = [
  { href: "/estate", label: "The Estate" },
  { href: "/estate/masterplan", label: "Masterplan" },
  { href: "/residences", label: "Residences" },
  { href: "/lifestyle", label: "Lifestyle" },
  { href: "/gallery", label: "Galeri" },
  { href: "/story", label: "Our Story" },
] as const;

export const FOOTER_GROUPS = [
  {
    title: "Kawasan",
    links: [
      { href: "/estate", label: "The Estate" },
      { href: "/estate/masterplan", label: "Masterplan interaktif" },
      { href: "/estate/amenities", label: "Fasilitas" },
      { href: "/lifestyle", label: "Lifestyle & lanskap" },
    ],
  },
  {
    title: "Hunian",
    links: [
      { href: "/residences", label: "Semua hunian" },
      { href: "/residences/private-villa", label: "Private Villa" },
      { href: "/residences/private-villa/explore", label: "Jelajah villa 3D" },
      { href: "/residences/townhouses", label: "Townhouse" },
    ],
  },
  {
    title: "Informasi",
    links: [
      { href: "/gallery", label: "Galeri" },
      { href: "/story", label: "Our Story" },
      { href: "/faq", label: "FAQ" },
      { href: "/contact", label: "Private Inquiry" },
      { href: "/privacy", label: "Privasi" },
    ],
  },
] as const;

export const STATUS_META: Record<ContentStatus, { label: string; description: string }> = {
  confirmed: { label: "Terkonfirmasi", description: "Disediakan dan disetujui pemilik proyek." },
  concept: { label: "Rencana konsep", description: "Gagasan desain yang belum menjadi kondisi final." },
  illustrative: {
    label: "Visualisasi ilustratif",
    description: "Visualisasi untuk menyampaikan ide — bukan dokumentasi kondisi nyata, tidak untuk pengukuran.",
  },
  placeholder: { label: "Belum tersedia", description: "Menunggu data dari pemilik proyek." },
};

export const FAQ: FaqItem[] = [
  {
    id: "status",
    question: "Apakah Serenity Hills sudah dibangun?",
    answer:
      "Belum. Serenity Hills saat ini adalah konsep pengembangan. Seluruh visual, masterplan, dan angka di website ini bersifat konsep atau ilustratif dan belum menggambarkan kondisi lapangan.",
    status: "concept",
  },
  {
    id: "location",
    question: "Di mana lokasi Serenity Hills?",
    answer:
      "Lokasi dan alamat belum dikonfirmasi untuk publikasi. Informasi akan ditambahkan setelah disetujui pemilik proyek.",
    status: "placeholder",
  },
  {
    id: "price",
    question: "Berapa harga Private Villa?",
    answer:
      "Harga dan ketersediaan unit belum tersedia. Website ini tidak menampilkan harga, stok, maupun penawaran penjualan.",
    status: "placeholder",
  },
  {
    id: "size",
    question: "Berapa luas Private Villa?",
    answer:
      "Blueprint referensi mencantumkan lahan 30 × 40 m (1.200 m²) dan luas bangunan sekitar ±650 m², dua lantai, 4 + 1 kamar tidur, dan 5 + 1 kamar mandi. Ukuran tiap ruang tidak tercantum dan belum diverifikasi arsitek.",
    status: "illustrative",
  },
  {
    id: "3d",
    question: "Apakah model 3D villa sesuai gambar kerja?",
    answer:
      "Tidak. Model 3D adalah visualisasi konseptual yang disusun dari interpretasi gambar raster blueprint. Ketinggian lantai, tebal dinding, material, dan dimensi ruang adalah asumsi pemodelan, bukan data teknik.",
    status: "illustrative",
  },
  {
    id: "units",
    question: "Berapa jumlah unit di kawasan?",
    answer:
      "Studi konsep awal menyebut skenario indikatif sekitar 2.300 unit pada kurang lebih 120 hektare, terdiri dari villa, townhouse, dan apartemen. Angka ini bukan hasil survei atau masterplan resmi.",
    status: "concept",
  },
  {
    id: "facilities",
    question: "Fasilitas apa saja yang tersedia?",
    answer:
      "Konsep kawasan mencakup clubhouse, lapangan olahraga, taman pusat dengan danau, koridor retail, serta lahan cadangan untuk pendidikan, kesehatan, dan ibadah. Seluruhnya berstatus rencana konsep dan belum beroperasi.",
    status: "concept",
  },
  {
    id: "inquiry",
    question: "Apakah formulir minat sudah terhubung ke tim proyek?",
    answer:
      "Belum. Formulir berjalan dalam mode demo: isian divalidasi tetapi tidak dikirim atau disimpan ke mana pun. Saluran kontak resmi akan ditampilkan setelah dikonfirmasi pemilik proyek.",
    status: "placeholder",
  },
  {
    id: "device",
    question: "Perangkat saya tidak bisa menampilkan 3D. Apa alternatifnya?",
    answer:
      "Semua informasi penting tetap tersedia tanpa 3D: daftar ruang, denah 2D interaktif, masterplan 2D, dan blueprint referensi. Jika WebGL tidak tersedia, website otomatis menampilkan versi 2D.",
    status: "confirmed",
  },
];
