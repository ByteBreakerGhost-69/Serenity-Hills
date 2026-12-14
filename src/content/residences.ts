import type { AssetReference, Residence, ResidenceCategory } from "./types";

const RENDER_SOURCE = "Render real-time dari model konseptual Serenity Hills (dibuat khusus untuk proyek ini)";
const RENDER_LICENSE = "Aset orisinal proyek — milik pemilik proyek";

export const render = (file: string, alt: string, width = 1600, height = 1000): AssetReference => ({
  src: `/images/renders/${file}`,
  alt,
  width,
  height,
  source: RENDER_SOURCE,
  license: RENDER_LICENSE,
  status: "illustrative",
});

export const BLUEPRINT_ASSET: AssetReference = {
  src: "/plans/serenity-private-villa-blueprint.png",
  alt: "Blueprint konsep Serenity Hills Private Villa: denah lantai 1, denah lantai 2, site plan, tampak depan, tampak samping, dan spesifikasi utama.",
  width: 1536,
  height: 1024,
  source: "Blueprint referensi yang disediakan pemilik proyek",
  license: "Referensi pemilik — hak redistribusi publik belum diverifikasi",
  status: "illustrative",
};

export const RESIDENCES: Residence[] = [
  {
    id: "private-villa",
    slug: "private-villa",
    name: "Private Villa",
    category: "villa",
    tagline: "Luxury Living in Perfect Harmony",
    summary:
      "Villa dua lantai di atas kavling 30 × 40 m dengan ruang tamu double height, primary suite, kolam renang, dan garasi empat mobil — disusun dari blueprint referensi.",
    status: "illustrative",
    districtId: "villa-enclave",
    plotArea: { value: 1200, unit: "m2", status: "illustrative", source: "Tertulis pada blueprint referensi" },
    plotDimensions: { widthM: 30, depthM: 40, status: "illustrative", source: "Tertulis pada blueprint referensi" },
    buildingArea: { value: 650, unit: "m2", qualifier: "approximately", status: "illustrative", source: "Tertulis “±650 m²” pada blueprint referensi" },
    floors: 2,
    bedroomLabel: "4 + 1 (Tamu)",
    bathroomLabel: "5 + 1",
    garageSpaces: 4,
    features: ["Kolam renang", "Garasi 4 mobil", "Teras depan & belakang", "Taman", "Ruang ibadah", "Ruang studi"],
    hasExplorer: true,
    plans: [
      { floorId: "GF", label: "Denah Lantai 1", geometryAccuracy: "approximate" },
      { floorId: "FF", label: "Denah Lantai 2", geometryAccuracy: "approximate" },
    ],
    poster: render("villa-front.jpg", "Visualisasi konseptual tampak depan Private Villa dengan jalan masuk melingkar dan taman tropis."),
    conceptNote:
      "Angka di atas disalin dari blueprint referensi. Model 3D dan denah interaktif adalah visualisasi konseptual hasil interpretasi gambar raster — bukan gambar kerja, tidak untuk pengukuran.",
  },
  {
    id: "garden-townhouse",
    slug: "garden-townhouse",
    name: "Garden Townhouse",
    category: "townhouse",
    tagline: "Hidup berkomunitas di sekitar taman bersama",
    summary:
      "Tipe townhouse dalam konsep Garden Townhouses. Desain unit, denah, dan ukuran belum tersedia — halaman ini menjelaskan arah konsep klasternya.",
    status: "concept",
    districtId: "garden-townhouses",
    features: ["Klaster mengelilingi taman komunal", "Jalur pejalan kaki teduh", "Dekat Clubhouse & Central Park"],
    hasExplorer: false,
    plans: [],
    poster: render("district-townhouses.jpg", "Visualisasi massing konseptual klaster Garden Townhouses dari udara."),
    conceptNote: "Belum ada desain unit. Ukuran, jumlah kamar, dan denah akan ditampilkan setelah disediakan pemilik proyek.",
  },
  {
    id: "the-residences-apartment",
    slug: "the-residences-apartment",
    name: "The Residences",
    category: "apartment",
    tagline: "Hunian kompak dengan pemandangan taman",
    summary:
      "Tipe apartemen menengah (mid-rise) dalam konsep zona The Residences dekat gerbang dan The Avenue. Desain bangunan dan unit belum tersedia.",
    status: "concept",
    districtId: "the-residences",
    features: ["Dekat gerbang & The Avenue", "Pemandangan ke Central Park", "Akses pejalan kaki ke retail"],
    hasExplorer: false,
    plans: [],
    poster: render("district-residences.jpg", "Visualisasi massing konseptual zona apartemen The Residences dan The Avenue."),
    conceptNote: "Belum ada desain bangunan maupun unit. Data akan ditampilkan setelah disediakan pemilik proyek.",
  },
];

export const RESIDENCE_CATEGORY_META: Record<ResidenceCategory, { label: string; plural: string; route: string; intro: string }> = {
  villa: {
    label: "Villa",
    plural: "Villa",
    route: "/residences/villas",
    intro: "Hunian berkepadatan rendah di Villa Enclave, dengan kavling luas dan privasi tinggi.",
  },
  townhouse: {
    label: "Townhouse",
    plural: "Townhouse",
    route: "/residences/townhouses",
    intro: "Rumah berderet yang mengelilingi taman komunal di Garden Townhouses.",
  },
  apartment: {
    label: "Apartemen",
    plural: "Apartemen",
    route: "/residences/apartments",
    intro: "Hunian mid-rise yang kompak di zona The Residences.",
  },
};

export function getResidence(slug: string): Residence | undefined {
  return RESIDENCES.find((r) => r.slug === slug);
}

export function filterResidences(
  list: Residence[],
  filter: { category?: ResidenceCategory | "all"; explorerOnly?: boolean },
): Residence[] {
  return list.filter((r) => {
    if (filter.category && filter.category !== "all" && r.category !== filter.category) return false;
    if (filter.explorerOnly && !r.hasExplorer) return false;
    return true;
  });
}
