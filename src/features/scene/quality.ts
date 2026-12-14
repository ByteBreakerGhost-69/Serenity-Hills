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
  fog: string;
  background: string;
  windowGlow: number;
  skyTurbidity: number;
  skyRayleigh: number;
  exposure: number;
}

export const LIGHTING: Record<LightingPreset, LightingConfig> = {
  morning: {
    sun: [-60, 32, 50],
    sunColor: "#ffe6c7",
    sunIntensity: 2.4,
    hemiSky: "#dfe8ee",
    hemiGround: "#6b6a55",
    hemiIntensity: 0.9,
    fog: "#dfe3df",
    background: "#d9e2e4",
    windowGlow: 0,
    skyTurbidity: 6,
    skyRayleigh: 1.2,
    exposure: 1.0,
  },
  afternoon: {
    sun: [45, 70, 35],
    sunColor: "#fff6e8",
    sunIntensity: 2.9,
    hemiSky: "#e3edf3",
    hemiGround: "#62674f",
    hemiIntensity: 1.0,
    fog: "#e2e7e6",
    background: "#d6e2e8",
    windowGlow: 0,
    skyTurbidity: 4,
    skyRayleigh: 0.8,
    exposure: 1.0,
  },
  evening: {
    sun: [60, 9, 42],
    sunColor: "#ffb27a",
    sunIntensity: 2.0,
    hemiSky: "#a4a6c2",
    hemiGround: "#4a3f31",
    hemiIntensity: 0.8,
    fog: "#6d6a7a",
    background: "#5b5a70",
    windowGlow: 1.6,
    skyTurbidity: 9,
    skyRayleigh: 2.6,
    exposure: 0.95,
  },
};
