export type QualityPreset = "auto" | "high" | "balanced" | "lite";
export type ResolvedQuality = Exclude<QualityPreset, "auto">;
export type LightingPreset = "morning" | "afternoon" | "evening";

export const QUALITY_LABEL: Record<QualityPreset, string> = {
  auto: "Otomatis",
  high: "Tinggi",
  balanced: "Seimbang",
  lite: "Ringan",
};

export const LIGHTING_LABEL: Record<LightingPreset, string> = {
  morning: "Pagi",
  afternoon: "Siang",
  evening: "Senja",
};

export interface QualitySettings {
  dpr: [number, number];
  shadows: boolean;
  shadowMapSize: number;
  treeDensity: number;
  antialias: boolean;
}

export const QUALITY_SETTINGS: Record<ResolvedQuality, QualitySettings> = {
  high: { dpr: [1, 2], shadows: true, shadowMapSize: 2048, treeDensity: 1, antialias: true },
  balanced: { dpr: [1, 1.5], shadows: true, shadowMapSize: 1024, treeDensity: 0.7, antialias: true },
  lite: { dpr: [1, 1], shadows: false, shadowMapSize: 512, treeDensity: 0.4, antialias: false },
};

/** Heuristik awal; PerformanceMonitor di scene dapat menurunkan DPR lebih lanjut. */
export function resolveQuality(preset: QualityPreset): ResolvedQuality {
  if (preset !== "auto") return preset;
  if (typeof window === "undefined") return "balanced";
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return "lite";
  const coarse = window.matchMedia?.("(pointer: coarse)").matches;
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;
  if (coarse || cores <= 4 || memory <= 4) return cores <= 2 || memory <= 2 ? "lite" : "balanced";
  return "high";
}

export function detectWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    return !!gl;
  } catch {
    return false;
  }
}

export interface LightingConfig {
  sun: [number, number, number];
  sunColor: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  /** Warna langit prosedural (juga menjadi sumber cahaya lingkungan & pantulan). */
  zenith: string;
  horizon: string;
  ground: string;
  cloud: number;
  skyBrightness: number;
  environmentIntensity: number;
  shadowStrength: number;
  fog: string;
  windowGlow: number;
  exposure: number;
}

/** Preset artistik untuk iklim tropis — bukan simulasi matahari pada lokasi nyata (lokasi belum ditentukan). */
export const LIGHTING: Record<LightingPreset, LightingConfig> = {
  morning: {
    sun: [-62, 34, 40],
    sunColor: "#ffdfb8",
    sunIntensity: 3.6,
    hemiSky: "#cfdde8",
    hemiGround: "#7a6e55",
    hemiIntensity: 0.12,
    zenith: "#6d99c6",
    horizon: "#e9e0d0",
    ground: "#6f6a52",
    cloud: 0.55,
    skyBrightness: 1.25,
    environmentIntensity: 0.55,
    shadowStrength: 0.92,
    fog: "#dfdcd2",
    windowGlow: 0,
    exposure: 0.95,
  },
  afternoon: {
    sun: [58, 52, 26],
    sunColor: "#fff0da",
    sunIntensity: 3.9,
    hemiSky: "#d3e2f0",
    hemiGround: "#77704f",
    hemiIntensity: 0.12,
    zenith: "#4f86c2",
    horizon: "#d5e2e6",
    ground: "#716c51",
    cloud: 0.7,
    skyBrightness: 1.1,
    environmentIntensity: 0.6,
    shadowStrength: 0.92,
    fog: "#d4dfe0",
    windowGlow: 0,
    exposure: 0.92,
  },
  evening: {
    sun: [60, 13, 42],
    sunColor: "#ffbd85",
    sunIntensity: 2.8,
    hemiSky: "#98abd8",
    hemiGround: "#4c4033",
    hemiIntensity: 0.7,
    zenith: "#3b5687",
    horizon: "#e4b08c",
    ground: "#3d362c",
    cloud: 0.5,
    skyBrightness: 1.1,
    environmentIntensity: 0.65,
    shadowStrength: 0.75,
    fog: "#a89590",
    windowGlow: 1.5,
    exposure: 1.22,
  },
};
