import type { Room, FloorId } from "./types";

/**
 * Ruang Private Villa — dibaca secara visual dari
 * reference-assets/blueprints/Serenity Hills Luxury Villa Blueprint.png.
 *
 * PENTING (lihat docs/06-villa-blueprint-spec.md):
 * - Nama ruang disalin dari label pada gambar.
 * - `rect` adalah perkiraan proporsional dari gambar raster terhadap kotak lahan
 *   30 × 40 m yang tertulis. Raster tidak berskala konsisten (skala horizontal dan
 *   vertikal gambar berbeda), sehingga posisi & ukuran ruang BUKAN dimensi teknik.
 * - `rect` hanya dipakai untuk menyusun denah 2D dan model 3D konseptual. Angka ini
 *   sengaja TIDAK ditampilkan kepada pengunjung sebagai ukuran ruang.
 * - Koordinat: x = kiri→kanan pada gambar (0–30), z = belakang (kolam) → depan (jalan masuk) (0–40).
 */

export const PLOT = { widthM: 30, depthM: 40 } as const;

/**
 * Asumsi pemodelan 3D (konseptual, belum dikonfirmasi arsitek).
 * Ketinggian diukur dari tampak depan/samping blueprint, dinormalkan ke dinding fasad 28 m
 * (docs/elevation-spec.md §2). Blueprint hanya mencantumkan catatan grafis elevasi ±12.50 m.
 */
export const MODEL_ASSUMPTIONS = {
  plinthM: 0.61,
  groundFloorHeightM: 4.3,
  firstFloorHeightM: 3.61,
  roofRiseM: 3.14,
  roofOverhangM: 1.0,
  wallThicknessM: 0.2,
} as const;

const approx = { geometryAccuracy: "approximate" as const, status: "illustrative" as const };

export const VILLA_ROOMS: Room[] = [
  // ───────────────────────── LANTAI 1 ─────────────────────────
  {
    id: "GF-POOL",
    floor: "GF",
    name: "Kolam Renang",
    kind: "water",
    description: "Kolam renang di taman belakang, menjadi latar visual bagi ruang makan dan teras belakang.",
    notes: ["Terlihat pada denah lantai 1 dan site plan.", "Kedalaman dan sistem kolam tidak tercantum."],
    rect: { x: 10.8, z: 2.6, w: 12.1, d: 5.1 },
    enclosed: false,
    ...approx,
  },
  {
    id: "GF-REAR-TERRACE",
    floor: "GF",
    name: "Teras Belakang",
    kind: "outdoor",
    description: "Teras semi-terbuka yang menghubungkan ruang keluarga dengan taman dan kolam.",
    notes: ["Peralihan indoor–outdoor ke arah taman belakang."],
    rect: { x: 3.0, z: 5.6, w: 7.2, d: 3.9 },
    enclosed: false,
    ...approx,
  },
  {
    id: "GF-LIVING-FAMILY",
    floor: "GF",
    name: "Ruang Keluarga",
    kind: "living",
    description: "Ruang keluarga di sisi belakang lantai dasar yang terbuka ke teras belakang.",
    notes: ["Berdekatan dengan dapur bersih dan teras belakang."],
    rect: { x: 2.6, z: 9.5, w: 7.4, d: 7.0 },
    enclosed: true,
    ...approx,
  },
  {
    id: "GF-DINING",
    floor: "GF",
    name: "Ruang Makan",
    kind: "living",
    description: "Ruang makan di poros tengah rumah, menghadap kolam renang di belakang.",
    notes: ["Denah menggambarkan meja makan panjang di tengah ruang."],
    rect: { x: 10.2, z: 9.5, w: 11.4, d: 5.1 },
    enclosed: true,
    ...approx,
  },
  {
    id: "GF-GUEST-BEDROOM",
    floor: "GF",
    name: "Kamar Tamu",
    kind: "bedroom",
    description: "Kamar tamu di lantai dasar — sesuai keterangan “+1 (Tamu)” pada blok spesifikasi.",
    notes: ["Didampingi kamar mandi tersendiri di sebelahnya."],
    rect: { x: 22.7, z: 9.5, w: 6.0, d: 5.3 },
    enclosed: true,
    ...approx,
  },
  {
    id: "GF-GUEST-BATH",
    floor: "GF",
    name: "Kamar Mandi",
    kind: "bath",
    description: "Kamar mandi di dekat kamar tamu pada lantai dasar.",
    notes: [],
    rect: { x: 22.7, z: 14.8, w: 6.0, d: 3.9 },
    enclosed: true,
    ...approx,
  },
  {
    id: "GF-LIVING-FORMAL",
    floor: "GF",
    name: "Ruang Tamu (Double Height)",
    kind: "living",
    description: "Ruang tamu utama dengan plafon setinggi dua lantai, menjadi pusat komposisi lantai dasar.",
    notes: [
      "Label “Double Height” tertulis pada denah.",
      "Pada gambar lantai 2, area void tergambar lebih ke depan daripada ruang tamu ini — lihat catatan ketidaksesuaian.",
    ],
    rect: { x: 10.2, z: 14.6, w: 11.4, d: 8.7 },
    enclosed: true,
    ...approx,
  },
  {
    id: "GF-KITCHEN-CLEAN",
    floor: "GF",
    name: "Dapur Bersih",
    kind: "service",
    description: "Dapur bersih untuk aktivitas harian, terhubung dengan ruang keluarga.",
    notes: ["Dipisahkan dari dapur kotor di sebelah depannya."],
    rect: { x: 2.6, z: 16.5, w: 7.4, d: 5.7 },
    enclosed: true,
    ...approx,
  },
  {
    id: "GF-KITCHEN-SERVICE",
    floor: "GF",
    name: "Dapur Kotor",
    kind: "service",
    description: "Dapur servis untuk memasak berat, berdekatan dengan ruang cuci dan gudang.",
    notes: [],
    rect: { x: 2.6, z: 22.2, w: 6.4, d: 4.4 },
    enclosed: true,
    ...approx,
  },
  {
    id: "GF-STUDIO",
    floor: "GF",
    name: "Ruang Studi",
    kind: "living",
    description: "Ruang studi/kerja di sisi kanan lantai dasar, terpisah dari area keluarga.",
    notes: [
      "Denah dan blok spesifikasi menulis “Ruang Studi”; dokumen spesifikasi menyebutnya “Ruang Studio”.",
    ],
    rect: { x: 22.7, z: 18.7, w: 6.0, d: 6.0 },
    enclosed: true,
    ...approx,
  },
  {
    id: "GF-FOYER",
    floor: "GF",
    name: "Foyer",
    kind: "circulation",
    description: "Ruang penerimaan setelah pintu utama, diapit dua tangga menuju lantai 2.",
    notes: ["Dua tangga terlihat mengapit foyer pada denah lantai 1."],
    rect: { x: 14.0, z: 23.3, w: 4.5, d: 5.1 },
    enclosed: true,
    ...approx,
  },
  {
    id: "GF-LAUNDRY",
    floor: "GF",
    name: "Ruang Cuci",
    kind: "service",
    description: "Ruang cuci di zona servis depan-kiri.",
    notes: [],
    rect: { x: 2.0, z: 27.3, w: 5.0, d: 4.4 },
    enclosed: true,
    ...approx,
  },
  {
    id: "GF-STORAGE",
    floor: "GF",
    name: "Gudang",
    kind: "service",
    description: "Gudang penyimpanan di samping ruang cuci.",
    notes: [],
    rect: { x: 7.0, z: 27.3, w: 5.6, d: 3.7 },
    enclosed: true,
    ...approx,
  },
  {
    id: "GF-GARAGE",
    floor: "GF",
    name: "Garasi (4 Mobil)",
    kind: "service",
    description: "Garasi untuk empat mobil di sisi depan-kanan, sesuai label pada denah dan blok spesifikasi.",
    notes: ["Empat posisi parkir tergambar berjajar."],
    rect: { x: 19.2, z: 27.3, w: 10.2, d: 8.4 },
    enclosed: true,
    ...approx,
  },
  {
    id: "GF-FRONT-TERRACE",
    floor: "GF",
    name: "Teras Depan",
    kind: "outdoor",
    description: "Teras kedatangan di muka pintu utama, menghadap jalan masuk melingkar.",
    notes: ["Tampak depan memperlihatkan portico berkolom di poros tengah."],
    rect: { x: 13.1, z: 28.4, w: 6.0, d: 5.9 },
    enclosed: false,
    ...approx,
  },

  // ───────────────────────── LANTAI 2 ─────────────────────────
  {
    id: "FF-PRIMARY-BEDROOM",
    floor: "FF",
    name: "Kamar Utama",
    kind: "bedroom",
    description: "Kamar tidur utama di sisi belakang lantai 2, menjadi bagian dari primary suite.",
    notes: ["Satu rangkaian dengan walk-in closet dan kamar mandi utama."],
    rect: { x: 3.5, z: 7.1, w: 6.4, d: 7.7 },
    enclosed: true,
    ...approx,
  },
  {
    id: "FF-WALK-IN-CLOSET",
    floor: "FF",
    name: "Walk In Closet",
    kind: "service",
    description: "Walk-in closet yang menghubungkan kamar utama dengan kamar mandi utama.",
    notes: [],
    rect: { x: 13.6, z: 7.1, w: 6.8, d: 5.5 },
    enclosed: true,
    ...approx,
  },
  {
    id: "FF-PRIMARY-BATH",
    floor: "FF",
    name: "Kamar Mandi Utama",
    kind: "bath",
    description: "Kamar mandi utama milik primary suite; denah menggambarkan bathtub.",
    notes: [],
    rect: { x: 21.7, z: 7.1, w: 5.4, d: 7.4 },
    enclosed: true,
    ...approx,
  },
  {
    id: "FF-PRAYER-ROOM",
    floor: "FF",
    name: "Ruang Ibadah",
    kind: "living",
    description: "Ruang ibadah yang tenang di sisi kiri lantai 2.",
    notes: ["Tercantum juga sebagai fasilitas pada blok spesifikasi."],
    rect: { x: 2.9, z: 15.6, w: 5.7, d: 5.5 },
    enclosed: true,
    ...approx,
  },
  {
    id: "FF-FAMILY-LOUNGE",
    floor: "FF",
    name: "Ruang Keluarga",
    kind: "living",
    description: "Ruang keluarga lantai 2 sebagai pusat sirkulasi menuju kamar-kamar.",
    notes: ["Tangga tergambar di sisi kanan ruang ini pada denah lantai 2."],
    rect: { x: 10.2, z: 14.6, w: 9.6, d: 6.5 },
    enclosed: true,
    ...approx,
  },
  {
    id: "FF-BATH-2",
    floor: "FF",
    name: "Kamar Mandi",
    kind: "bath",
    description: "Kamar mandi di sisi kanan lantai 2.",
    notes: ["Denah lantai 2 memuat beberapa label “Kamar Mandi”."],
    rect: { x: 22.0, z: 14.8, w: 4.8, d: 4.8 },
    enclosed: true,
    ...approx,
  },
  {
    id: "FF-BATH-3",
    floor: "FF",
    name: "Kamar Mandi",
    kind: "bath",
    description: "Kamar mandi kedua di sisi kanan lantai 2, dekat Kamar Tidur 3.",
    notes: [],
    rect: { x: 22.0, z: 20.0, w: 4.8, d: 4.0 },
    enclosed: true,
    ...approx,
  },
  {
    id: "FF-BEDROOM-2",
    floor: "FF",
    name: "Kamar Tidur 2",
    kind: "bedroom",
    description: "Kamar tidur di sisi depan-kiri lantai 2.",
    notes: [],
    rect: { x: 3.2, z: 24.4, w: 6.1, d: 6.9 },
    enclosed: true,
    ...approx,
  },
  {
    id: "FF-VOID",
    floor: "FF",
    name: "Void",
    kind: "void",
    description: "Bukaan vertikal di tengah lantai 2 yang menghubungkan secara visual kedua lantai.",
    notes: ["Posisi void pada gambar tidak tepat segaris dengan ruang tamu double height di lantai 1."],
    rect: { x: 11.2, z: 22.5, w: 8.6, d: 8.8 },
    enclosed: false,
    ...approx,
  },
  {
    id: "FF-BEDROOM-3",
    floor: "FF",
    name: "Kamar Tidur 3",
    kind: "bedroom",
    description: "Kamar tidur di sisi depan-kanan lantai 2.",
    notes: [],
    rect: { x: 20.8, z: 24.4, w: 6.0, d: 6.9 },
    enclosed: true,
    ...approx,
  },
  {
    id: "FF-BALCONY",
    floor: "FF",
    name: "Balkon / Teras",
    kind: "outdoor",
    description: "Balkon memanjang di muka depan lantai 2, menghadap jalan masuk.",
    notes: [],
    rect: { x: 2.9, z: 31.3, w: 24.5, d: 2.6 },
    enclosed: false,
    ...approx,
  },
];

/** Elemen tergambar tetapi tidak berlabel — dirender di 3D/denah tanpa bisa dipilih sebagai ruang. */
export const VILLA_STAIRS: { id: string; floor: FloorId; rect: { x: number; z: number; w: number; d: number }; run: "z" | "x" }[] = [
  { id: "stair-gf-west", floor: "GF", rect: { x: 10.4, z: 23.3, w: 3.4, d: 3.6 }, run: "z" },
  { id: "stair-gf-east", floor: "GF", rect: { x: 18.6, z: 23.3, w: 3.0, d: 3.6 }, run: "z" },
  { id: "stair-ff", floor: "FF", rect: { x: 19.9, z: 14.8, w: 1.6, d: 6.0 }, run: "z" },
];

/** Pertanyaan terbuka ketidaksesuaian blueprint — juga ditampilkan di halaman villa. */
export const BLUEPRINT_DISCREPANCIES: string[] = [
  "Blok spesifikasi menyebut 4 + 1 kamar tidur, sedangkan denah memperlihatkan Kamar Utama, Kamar Tidur 2, Kamar Tidur 3, dan Kamar Tamu (3 + 1). Kamar tidur keempat belum teridentifikasi.",
  "Void di lantai 2 tergambar di atas area foyer/teras depan, bukan tepat di atas Ruang Tamu (Double Height) di lantai 1.",
  "Lantai 1 menggambarkan dua tangga mengapit foyer, sedangkan lantai 2 menggambarkan satu tangga di samping Ruang Keluarga.",
  "Gambar raster tidak berskala seragam: skala horizontal dan vertikal pada denah berbeda, sehingga tidak dapat diukur.",
  "Belum diketahui apakah ±650 m² luas bangunan mencakup garasi, teras, dan balkon.",
];

export const FLOORS: { id: FloorId; label: string; shortLabel: string }[] = [
  { id: "GF", label: "Lantai 1", shortLabel: "L1" },
  { id: "FF", label: "Lantai 2", shortLabel: "L2" },
];

export function getRoom(id: string | null | undefined): Room | undefined {
  if (!id) return undefined;
  return VILLA_ROOMS.find((r) => r.id === id);
}

export function roomsOnFloor(floor: FloorId): Room[] {
  return VILLA_ROOMS.filter((r) => r.floor === floor);
}

export const ROOM_KIND_LABEL: Record<Room["kind"], string> = {
  living: "Ruang hidup",
  bedroom: "Kamar tidur",
  bath: "Kamar mandi",
  service: "Servis",
  outdoor: "Ruang luar",
  circulation: "Sirkulasi",
  void: "Void",
  water: "Air",
};
