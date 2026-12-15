import type { GalleryCategory, GalleryItem } from "./types";
import { BLUEPRINT_ASSET, render } from "./residences";

export const GALLERY_CATEGORY_LABEL: Record<GalleryCategory, string> = {
  exterior: "Eksterior",
  interior: "Interior",
  landscape: "Lanskap",
  masterplan: "Kawasan",
  blueprint: "Blueprint",
};

export const GALLERY: GalleryItem[] = [
  {
    id: "villa-front",
    category: "exterior",
    title: "Kedatangan — tampak depan",
    caption: "Private Villa dari jalan masuk melingkar, dengan portico berpier persegi setinggi dua lantai.",
    image: render("villa-front.jpg", "Visualisasi konseptual tampak depan Private Villa dengan jalan masuk melingkar."),
  },
  {
    id: "villa-rear",
    category: "exterior",
    title: "Taman belakang & kolam",
    caption: "Sisi belakang villa yang terbuka ke kolam renang dan teras belakang.",
    image: render("villa-rear-pool.jpg", "Visualisasi konseptual sisi belakang villa dengan kolam renang dan teras."),
  },
  {
    id: "villa-dusk",
    category: "exterior",
    title: "Senja di Private Villa",
    caption: "Preset pencahayaan senja dengan cahaya hangat dari dalam rumah.",
    image: render("villa-dusk.jpg", "Visualisasi konseptual villa saat senja dengan jendela bercahaya hangat."),
  },
  {
    id: "villa-aerial",
    category: "exterior",
    title: "Villa dari udara",
    caption: "Pandangan isometrik kavling 30 × 40 m: atap perisai, garasi, dan taman.",
    image: render("villa-aerial.jpg", "Visualisasi konseptual villa dari udara dalam kavling bertaman."),
  },
  {
    id: "villa-cutaway-gf",
    category: "interior",
    title: "Potongan Lantai 1",
    caption: "Cutaway lantai dasar: ruang tamu, ruang makan, ruang keluarga, dan area servis.",
    image: render("villa-cutaway-gf.jpg", "Visualisasi potongan lantai 1 villa yang memperlihatkan susunan ruang."),
  },
  {
    id: "villa-cutaway-ff",
    category: "interior",
    title: "Potongan Lantai 2",
    caption: "Cutaway lantai atas: primary suite, ruang keluarga, void, dan kamar tidur.",
    image: render("villa-cutaway-ff.jpg", "Visualisasi potongan lantai 2 villa yang memperlihatkan susunan ruang."),
  },
  {
    id: "villa-garden",
    category: "landscape",
    title: "Taman tropis",
    caption: "Lanskap kavling dengan pohon peneduh dan palem di sekeliling villa.",
    image: render("villa-garden.jpg", "Visualisasi konseptual taman tropis di sekeliling villa."),
  },
  {
    id: "estate-park",
    category: "landscape",
    title: "Central Park & danau",
    caption: "Jantung hijau kawasan dalam visualisasi massing konseptual.",
    image: render("estate-park.jpg", "Visualisasi massing konseptual Central Park dan danau retensi."),
  },
  {
    id: "estate-aerial",
    category: "masterplan",
    title: "Kawasan dari udara",
    caption: "Model massing konseptual seluruh distrik — tidak berskala, bukan masterplan resmi.",
    image: render("estate-aerial.jpg", "Visualisasi massing konseptual seluruh kawasan Serenity Hills dari udara."),
  },
  {
    id: "district-townhouses",
    category: "masterplan",
    title: "Garden Townhouses",
    caption: "Massing konseptual klaster townhouse di sisi timur kawasan.",
    image: render("district-townhouses.jpg", "Visualisasi massing konseptual klaster Garden Townhouses."),
  },
  {
    id: "district-residences",
    category: "masterplan",
    title: "The Residences & The Avenue",
    caption: "Massing konseptual zona apartemen dan koridor retail dekat gerbang.",
    image: render("district-residences.jpg", "Visualisasi massing konseptual zona apartemen dan koridor retail."),
  },
  {
    id: "blueprint",
    category: "blueprint",
    title: "Blueprint referensi Private Villa",
    caption: "Gambar konsep dari pemilik proyek: denah, site plan, tampak, dan spesifikasi. Bukan gambar kerja.",
    image: BLUEPRINT_ASSET,
  },
];
