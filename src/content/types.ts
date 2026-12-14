/**
 * Serenity Hills — content model.
 * Semua fakta publik membawa `status` agar konsep tidak tampil sebagai fakta terkonfirmasi.
 * Lihat docs/09-data-model-and-content.md.
 */

export type ContentStatus = "confirmed" | "concept" | "illustrative" | "placeholder";

export interface Measurement {
  value: number;
  unit: "m2" | "m" | "unit" | "ha";
  qualifier?: "approximately" | "range";
  status: ContentStatus;
  /** Keterangan asal angka, mis. "Tertulis pada blueprint referensi". */
  source?: string;
}

export interface AssetReference {
  src: string;
  alt: string;
  width: number;
  height: number;
  source: string;
  license: string;
  attribution?: string;
  status: ContentStatus;
}

export type DistrictCategory =
  | "villa"
  | "townhouse"
  | "apartment"
  | "retail"
  | "club"
  | "education"
  | "health"
  | "worship"
  | "staff"
  | "green";

export type ResidenceCategory = "villa" | "townhouse" | "apartment";

/** Titik pada grid konseptual masterplan (unit SVG, BUKAN koordinat survei). */
export type PlanPoint = readonly [number, number];

export interface District {
  id: string;
  slug: string;
  name: string;
  category: DistrictCategory;
  shortDescription: string;
  longDescription: string;
  status: ContentStatus;
  /** Luas lahan indikatif dari studi konsep. */
  landArea?: Measurement;
  unitEstimate?: Measurement;
  /** Poligon ilustratif pada grid masterplan lokal. */
  polygon: readonly PlanPoint[];
  /** Posisi label pada grid masterplan. */
  labelAt: PlanPoint;
  linkedResidenceIds: string[];
  linkedAmenityIds: string[];
  /** Tinggi massing di scene 3D estate (meter konseptual). */
  massingHeight: number;
}

export type AmenityCategory =
  | "clubhouse"
  | "sports"
  | "park"
  | "retail"
  | "education"
  | "health"
  | "worship"
  | "circulation";

export interface Amenity {
  id: string;
  name: string;
  category: AmenityCategory;
  description: string;
  districtId?: string;
  status: ContentStatus;
  /** Tidak pernah diasumsikan aktif. */
  operationalStatus: "planned-concept" | "unknown";
  /** Penanda pada masterplan (grid lokal). */
  marker?: PlanPoint;
}

export type FloorId = "GF" | "FF";

/** Persegi panjang konseptual dalam meter pada denah lahan 30 × 40 m (x: kiri→kanan, z: belakang→depan). */
export interface RoomRect {
  x: number;
  z: number;
  w: number;
  d: number;
}

export type RoomKind = "living" | "bedroom" | "bath" | "service" | "outdoor" | "circulation" | "void" | "water";

export interface Room {
  id: string;
  floor: FloorId;
  /** Nama persis seperti tertulis pada blueprint. */
  name: string;
  kind: RoomKind;
  description: string;
  notes: string[];
  rect: RoomRect;
  /** Ruang outdoor/void tidak diberi volume dinding di 3D. */
  enclosed: boolean;
  geometryAccuracy: "approximate";
  status: ContentStatus;
}

export interface FloorPlan {
  floorId: FloorId;
  label: string;
  geometryAccuracy: "exact" | "approximate" | "none";
}

export interface Residence {
  id: string;
  slug: string;
  name: string;
  category: ResidenceCategory;
  tagline: string;
  summary: string;
  status: ContentStatus;
  districtId: string;
  plotArea?: Measurement;
  plotDimensions?: { widthM: number; depthM: number; status: ContentStatus; source: string };
  buildingArea?: Measurement;
  floors?: number;
  bedroomLabel?: string;
  bathroomLabel?: string;
  garageSpaces?: number;
  features: string[];
  /** Hanya residence yang punya model 3D & denah yang memiliki `explorer`. */
  hasExplorer: boolean;
  plans: FloorPlan[];
  poster: AssetReference;
  conceptNote?: string;
}

export type GalleryCategory = "exterior" | "interior" | "landscape" | "masterplan" | "blueprint";

export interface GalleryItem {
  id: string;
  category: GalleryCategory;
  title: string;
  caption: string;
  image: AssetReference;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  status: ContentStatus;
}
