import type { Amenity, District, DistrictCategory, Measurement, PlanPoint } from "./types";

/**
 * Data kawasan — seluruhnya berstatus KONSEP.
 * Sumber angka: project-data/estate-concept.json (ringkasan studi konsep, bukan survei).
 * Geometri adalah tata letak ilustratif pada grid lokal 1200 × 900 unit — bukan koordinat
 * geografis, bukan batas kavling, tidak berskala.
 */

export const ESTATE = {
  name: "Serenity Hills",
  experienceName: "Serenity Hills — Immersive Estate Experience",
  tagline: "Ruang hidup yang tenang, terencana, hijau, dan dirancang dengan perhatian pada detail.",
  siteArea: { value: 120, unit: "ha", qualifier: "approximately", status: "concept", source: "Studi konsep awal" } satisfies Measurement,
  unitEstimate: { value: 2300, unit: "unit", qualifier: "approximately", status: "concept", source: "Studi konsep awal" } satisfies Measurement,
  statusNote:
    "Serenity Hills saat ini adalah konsep pengembangan. Angka luas, jumlah unit, fasilitas, dan tata letak bersifat indikatif dan belum merupakan masterplan resmi, perizinan, maupun penawaran penjualan.",
} as const;

export const PLAN_VIEWBOX = { width: 1200, height: 900 } as const;

/** Batas kawasan ilustratif. */
export const SITE_BOUNDARY: PlanPoint[] = [
  [70, 150], [420, 60], [800, 70], [1110, 175], [1160, 470], [1090, 790],
  [860, 850], [640, 880], [560, 880], [320, 840], [90, 730], [45, 420],
];

const ha = (value: number): Measurement => ({ value, unit: "ha", qualifier: "approximately", status: "concept", source: "Studi konsep awal" });
const units = (value: number): Measurement => ({ value, unit: "unit", qualifier: "approximately", status: "concept", source: "Studi konsep awal" });

export const DISTRICTS: District[] = [
  {
    id: "villa-enclave",
    slug: "villa-enclave",
    name: "Villa Enclave",
    category: "villa",
    shortDescription: "Kawasan villa berkepadatan rendah di dataran tertinggi, dikelilingi kanopi pohon matang.",
    longDescription:
      "Villa Enclave dirancang sebagai lingkungan paling tenang di Serenity Hills: kavling luas, jalan lingkungan yang melengkung mengikuti kontur, dan taman saku di antara kelompok rumah. Private Villa referensi berada dalam konsep kawasan ini.",
    status: "concept",
    landArea: ha(50),
    unitEstimate: units(500),
    polygon: [[100, 165], [430, 90], [780, 100], [760, 300], [600, 290], [470, 330], [420, 440], [260, 470], [110, 430], [80, 300]],
    labelAt: [380, 230],
    linkedResidenceIds: ["private-villa"],
    linkedAmenityIds: ["pocket-parks", "hillside-trail"],
    massingHeight: 9,
  },
  {
    id: "garden-townhouses",
    slug: "garden-townhouses",
    name: "Garden Townhouses",
    category: "townhouse",
    shortDescription: "Klaster townhouse berderet dengan taman komunal dan jalur pejalan kaki teduh.",
    longDescription:
      "Garden Townhouses mengelompokkan rumah berderet di sekitar halaman hijau bersama, sehingga setiap klaster memiliki ruang bermain dan ruang duduk yang dapat dicapai berjalan kaki.",
    status: "concept",
    landArea: ha(30),
    unitEstimate: units(1200),
    polygon: [[800, 100], [1090, 195], [1130, 470], [1070, 650], [890, 620], [880, 450], [800, 410], [775, 300]],
    labelAt: [960, 360],
    linkedResidenceIds: ["garden-townhouse"],
    linkedAmenityIds: ["community-greens"],
    massingHeight: 10,
  },
  {
    id: "the-residences",
    slug: "the-residences",
    name: "The Residences",
    category: "apartment",
    shortDescription: "Zona hunian menengah (mid-rise) di dekat gerbang dan koridor komersial.",
    longDescription:
      "The Residences menempatkan bangunan apartemen menengah dekat akses utama dan The Avenue, memberi pilihan hunian yang lebih kompak dengan pemandangan ke taman pusat.",
    status: "concept",
    landArea: ha(6),
    unitEstimate: units(600),
    polygon: [[330, 585], [430, 555], [520, 565], [540, 690], [420, 730], [340, 695]],
    labelAt: [435, 645],
    linkedResidenceIds: ["the-residences-apartment"],
    linkedAmenityIds: ["the-avenue"],
    massingHeight: 34,
  },
  {
    id: "central-park",
    slug: "central-park",
    name: "Central Park & Danau",
    category: "green",
    shortDescription: "Jantung hijau kawasan: taman pusat, danau retensi, dan jalur jogging.",
    longDescription:
      "Central Park menjadi ruang terbuka utama yang menyatukan seluruh distrik. Danau retensi berfungsi sebagai elemen lanskap dan konsep pengelolaan air hujan; jalur pejalan kaki melingkarinya.",
    status: "concept",
    landArea: ha(13),
    polygon: [[470, 345], [600, 305], [740, 320], [790, 420], [740, 540], [600, 570], [480, 520], [440, 430]],
    labelAt: [612, 372],
    linkedResidenceIds: [],
    linkedAmenityIds: ["central-park", "lake-promenade", "jogging-loop"],
    massingHeight: 0,
  },
  {
    id: "club-sports",
    slug: "club-sports",
    name: "Clubhouse & Olahraga",
    category: "club",
    shortDescription: "Clubhouse, kolam renang komunal, dan lapangan olahraga di tepi taman pusat.",
    longDescription:
      "Zona klub ditempatkan di tepi Central Park agar dapat diakses dari semua distrik. Konsepnya mencakup clubhouse, kolam renang komunal, dan lapangan olahraga.",
    status: "concept",
    landArea: ha(2),
    polygon: [[790, 430], [870, 455], [875, 565], [770, 585], [745, 545]],
    labelAt: [815, 515],
    linkedResidenceIds: [],
    linkedAmenityIds: ["clubhouse", "sports-courts"],
    massingHeight: 8,
  },
  {
    id: "the-avenue",
    slug: "the-avenue",
    name: "The Avenue",
    category: "retail",
    shortDescription: "Koridor retail dan F&B di sepanjang boulevard utama dari gerbang.",
    longDescription:
      "The Avenue adalah boulevard kedatangan yang diapit area retail dan F&B skala lingkungan, menjadi ruang sosial antara gerbang dan taman pusat.",
    status: "concept",
    landArea: ha(3),
    polygon: [[555, 600], [645, 600], [668, 760], [605, 845], [540, 760]],
    labelAt: [600, 700],
    linkedResidenceIds: [],
    linkedAmenityIds: ["the-avenue", "arrival-gate"],
    massingHeight: 12,
  },
  {
    id: "education",
    slug: "education",
    name: "Zona Pendidikan",
    category: "education",
    shortDescription: "Lahan yang dicadangkan dalam konsep untuk fasilitas pendidikan.",
    longDescription:
      "Konsep mencadangkan lahan untuk fasilitas pendidikan di dekat akses utama. Jenis sekolah dan operatornya belum ditentukan.",
    status: "concept",
    landArea: ha(2),
    polygon: [[700, 600], [860, 640], [840, 730], [700, 720]],
    labelAt: [775, 672],
    linkedResidenceIds: [],
    linkedAmenityIds: ["school-reserve"],
    massingHeight: 12,
  },
  {
    id: "health",
    slug: "health",
    name: "Zona Kesehatan",
    category: "health",
    shortDescription: "Lahan yang dicadangkan dalam konsep untuk fasilitas kesehatan.",
    longDescription:
      "Konsep mencadangkan lahan untuk fasilitas kesehatan skala lingkungan. Jenis layanan dan operator belum ditentukan.",
    status: "concept",
    landArea: ha(2),
    polygon: [[700, 742], [845, 752], [805, 825], [680, 822]],
    labelAt: [760, 787],
    linkedResidenceIds: [],
    linkedAmenityIds: ["health-reserve"],
    massingHeight: 10,
  },
  {
    id: "worship",
    slug: "worship",
    name: "Tempat Ibadah",
    category: "worship",
    shortDescription: "Lahan yang dicadangkan dalam konsep untuk tempat ibadah.",
    longDescription: "Konsep mencadangkan lahan untuk tempat ibadah yang dapat dicapai dari distrik hunian barat.",
    status: "concept",
    landArea: ha(1),
    polygon: [[300, 492], [400, 472], [420, 540], [330, 560]],
    labelAt: [360, 518],
    linkedResidenceIds: [],
    linkedAmenityIds: ["worship-reserve"],
    massingHeight: 14,
  },
  {
    id: "staff-housing",
    slug: "staff-housing",
    name: "Hunian Staf & Servis",
    category: "staff",
    shortDescription: "Zona pendukung untuk hunian staf dan fasilitas servis kawasan.",
    longDescription: "Konsep menempatkan hunian staf dan fungsi servis di sisi barat daya dengan akses terpisah dari jalur utama.",
    status: "concept",
    landArea: ha(1),
    polygon: [[115, 620], [300, 600], [320, 700], [205, 760], [125, 712]],
    labelAt: [215, 675],
    linkedResidenceIds: [],
    linkedAmenityIds: [],
    massingHeight: 8,
  },
];

export const DISTRICT_CATEGORY_META: Record<DistrictCategory, { label: string; fill: string; stroke: string; pattern?: string }> = {
  villa: { label: "Hunian villa", fill: "#C4CDB4", stroke: "#29463D" },
  townhouse: { label: "Hunian townhouse", fill: "#D8C9A8", stroke: "#7A6440" },
  apartment: { label: "Hunian mid-rise", fill: "#C9BDA9", stroke: "#5B4F3E" },
  green: { label: "Taman & ruang hijau", fill: "#9DB59A", stroke: "#29463D" },
  club: { label: "Klub & olahraga", fill: "#B9C6CF", stroke: "#3E5566" },
  retail: { label: "Retail & F&B", fill: "#E0B98F", stroke: "#8A5A2B" },
  education: { label: "Pendidikan", fill: "#CDBFD6", stroke: "#5C4A6B" },
  health: { label: "Kesehatan", fill: "#D7B4B0", stroke: "#7A3F38" },
  worship: { label: "Tempat ibadah", fill: "#E5D9B6", stroke: "#7D6B35" },
  staff: { label: "Staf & servis", fill: "#C8C6BF", stroke: "#5A5852" },
};

/** Jalan konseptual (SVG path, grid lokal). */
export const ROADS: { id: string; kind: "primary" | "secondary"; d: string }[] = [
  { id: "boulevard", kind: "primary", d: "M600 885 L600 600" },
  { id: "park-ring", kind: "primary", d: "M600 600 C 470 595 415 520 418 440 C 422 350 500 292 610 288 C 720 284 805 345 808 440 C 811 530 730 598 600 600" },
  { id: "villa-loop-west", kind: "secondary", d: "M455 330 C 380 300 300 300 230 250 C 180 215 140 260 150 330 C 160 390 230 410 300 400" },
  { id: "villa-spine-north", kind: "secondary", d: "M610 288 C 605 230 600 180 560 130" },
  { id: "villa-east", kind: "secondary", d: "M690 300 C 700 240 720 190 760 150" },
  { id: "townhouse-loop", kind: "secondary", d: "M800 390 C 880 330 960 260 1060 250 M880 455 C 950 470 1030 450 1100 420 M890 560 C 960 580 1030 590 1080 560" },
  { id: "west-link", kind: "secondary", d: "M425 500 C 360 570 280 590 210 600 C 170 610 140 650 150 700" },
  { id: "south-link", kind: "secondary", d: "M600 745 C 650 735 690 735 700 730 M600 790 C 640 790 670 790 690 785" },
];

/** Badan air ilustratif. */
export const WATER: { id: string; d: string }[] = [
  { id: "central-lake", d: "M520 440 C 530 405 590 395 640 405 C 700 415 735 440 720 475 C 705 510 640 520 590 510 C 540 500 512 475 520 440 Z" },
  { id: "west-pond", d: "M190 520 C 210 500 255 505 262 530 C 268 555 235 572 205 565 C 180 558 175 538 190 520 Z" },
];

export const AMENITIES: Amenity[] = [
  { id: "arrival-gate", name: "Gerbang Kedatangan", category: "circulation", description: "Gerbang utama dan plaza kedatangan di ujung selatan boulevard.", districtId: "the-avenue", status: "concept", operationalStatus: "planned-concept", marker: [600, 862] },
  { id: "the-avenue", name: "The Avenue — Retail & F&B", category: "retail", description: "Deretan retail dan kafe skala lingkungan di sepanjang boulevard.", districtId: "the-avenue", status: "concept", operationalStatus: "planned-concept", marker: [602, 735] },
  { id: "central-park", name: "Central Park", category: "park", description: "Taman pusat dengan lapangan rumput, pepohonan peneduh, dan area duduk.", districtId: "central-park", status: "concept", operationalStatus: "planned-concept", marker: [520, 380] },
  { id: "lake-promenade", name: "Promenade Danau", category: "park", description: "Jalur tepi danau retensi untuk berjalan santai.", districtId: "central-park", status: "concept", operationalStatus: "planned-concept", marker: [660, 520] },
  { id: "jogging-loop", name: "Jalur Jogging Taman", category: "sports", description: "Lintasan melingkar mengelilingi taman pusat.", districtId: "central-park", status: "concept", operationalStatus: "planned-concept", marker: [455, 470] },
  { id: "clubhouse", name: "Clubhouse", category: "clubhouse", description: "Bangunan klub dengan ruang serbaguna dan kolam renang komunal.", districtId: "club-sports", status: "concept", operationalStatus: "planned-concept", marker: [805, 480] },
  { id: "sports-courts", name: "Lapangan Olahraga", category: "sports", description: "Lapangan tenis/serbaguna dalam konsep zona klub.", districtId: "club-sports", status: "concept", operationalStatus: "planned-concept", marker: [835, 548] },
  { id: "pocket-parks", name: "Taman Saku Villa", category: "park", description: "Taman kecil di antara kelompok villa.", districtId: "villa-enclave", status: "concept", operationalStatus: "planned-concept", marker: [250, 320] },
  { id: "hillside-trail", name: "Jalur Bukit", category: "park", description: "Jalur pejalan kaki di sepanjang sisi utara Villa Enclave.", districtId: "villa-enclave", status: "concept", operationalStatus: "planned-concept", marker: [560, 150] },
  { id: "community-greens", name: "Taman Komunal Townhouse", category: "park", description: "Halaman hijau bersama di tengah klaster townhouse.", districtId: "garden-townhouses", status: "concept", operationalStatus: "planned-concept", marker: [990, 400] },
  { id: "school-reserve", name: "Cadangan Lahan Pendidikan", category: "education", description: "Lahan dicadangkan; jenis fasilitas belum ditentukan.", districtId: "education", status: "concept", operationalStatus: "unknown", marker: [775, 690] },
  { id: "health-reserve", name: "Cadangan Lahan Kesehatan", category: "health", description: "Lahan dicadangkan; jenis layanan belum ditentukan.", districtId: "health", status: "concept", operationalStatus: "unknown", marker: [755, 800] },
  { id: "worship-reserve", name: "Cadangan Lahan Tempat Ibadah", category: "worship", description: "Lahan dicadangkan untuk tempat ibadah.", districtId: "worship", status: "concept", operationalStatus: "unknown", marker: [360, 535] },
];

export const AMENITY_CATEGORY_LABEL: Record<Amenity["category"], string> = {
  clubhouse: "Clubhouse",
  sports: "Olahraga",
  park: "Taman",
  retail: "Retail & F&B",
  education: "Pendidikan",
  health: "Kesehatan",
  worship: "Ibadah",
  circulation: "Sirkulasi",
};

/** Tata guna lahan lain dari studi konsep (untuk ringkasan komposisi). */
export const LAND_USE_SUMMARY: { id: string; label: string; ha: number; category: DistrictCategory | "infra" }[] = [
  { id: "villa", label: "Villa eksklusif", ha: 50, category: "villa" },
  { id: "townhouse", label: "Townhouse", ha: 30, category: "townhouse" },
  { id: "green-water", label: "Ruang terbuka hijau & air", ha: 13, category: "green" },
  { id: "roads", label: "Jalan & infrastruktur", ha: 10, category: "infra" },
  { id: "mid-rise", label: "Apartemen menengah", ha: 6, category: "apartment" },
  { id: "retail", label: "Komersial / retail / F&B", ha: 3, category: "retail" },
  { id: "club", label: "Klub rekreasi & olahraga", ha: 2, category: "club" },
  { id: "education", label: "Pendidikan", ha: 2, category: "education" },
  { id: "health", label: "Kesehatan", ha: 2, category: "health" },
  { id: "worship", label: "Tempat ibadah", ha: 1, category: "worship" },
  { id: "staff", label: "Perumahan staf", ha: 1, category: "staff" },
];

export function getDistrict(idOrSlug: string | null | undefined): District | undefined {
  if (!idOrSlug) return undefined;
  return DISTRICTS.find((d) => d.id === idOrSlug || d.slug === idOrSlug);
}

export function getAmenity(id: string): Amenity | undefined {
  return AMENITIES.find((a) => a.id === id);
}

export function polygonCentroid(points: readonly PlanPoint[]): PlanPoint {
  let x = 0;
  let y = 0;
  for (const [px, py] of points) {
    x += px;
    y += py;
  }
  return [x / points.length, y / points.length];
}

export function polygonToPath(points: readonly PlanPoint[]): string {
  return points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x} ${y}`).join(" ") + " Z";
}

export function pointInPolygon([x, y]: PlanPoint, poly: readonly PlanPoint[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}
