import { notFound } from "next/navigation";
import { CaptureStage, type Shot } from "@/features/capture/CaptureStage";

export const metadata = { robots: { index: false, follow: false } };

/** Daftar pose kamera untuk aset render orisinal (lihat scripts/capture-renders.mjs). */
const SHOTS: Record<string, Shot> = {
  "hero-dusk": { scene: "villa", pose: [30, 7, 44, 0, 5, 2], lighting: "evening" },
  "villa-front": { scene: "villa", pose: [5, 5.5, 50, 0, 4.8, 0], lighting: "afternoon" },
  "villa-rear-pool": { scene: "villa", pose: [-16, 8, -40, 1, 3, -6], lighting: "morning" },
  "villa-dusk": { scene: "villa", pose: [-36, 10, 36, 0, 4.5, 0], lighting: "evening" },
  "villa-aerial": { scene: "villa", pose: [38, 44, 46, 0, 1, 0], lighting: "afternoon" },
  "villa-cutaway-gf": { scene: "villa", pose: [18, 27, 29, 0, 0.5, 2], lighting: "afternoon", viewMode: "GF" },
  "villa-cutaway-ff": { scene: "villa", pose: [18, 30, 29, 0, 4.5, 2], lighting: "afternoon", viewMode: "FF" },
  "villa-garden": { scene: "villa", pose: [-24, 2.6, 30, 0, 4.5, 6], lighting: "morning" },
  // Elevasi ortografis untuk scripts/compare-elevation.mjs (viewport 1600×700 → 40 m lebar, pusat y = 6 m).
  "front-ortho": { scene: "villa", pose: [0, 0, 0, 0, 0, 0], lighting: "afternoon", landscape: false, ortho: { view: "front", worldWidth: 40, centerY: 6 } },
  "side-ortho": { scene: "villa", pose: [0, 0, 0, 0, 0, 0], lighting: "afternoon", landscape: false, ortho: { view: "side", worldWidth: 40, centerY: 6 } },
  "estate-aerial": { scene: "estate", pose: [60, 520, 600, 0, 0, 40], lighting: "afternoon" },
  "estate-park": { scene: "estate", pose: [90, 140, 150, 10, 0, -15], lighting: "morning" },
  "district-townhouses": { scene: "estate", pose: [430, 150, 170, 360, 0, -40], lighting: "afternoon" },
  "district-residences": { scene: "estate", pose: [-40, 160, 420, -90, 0, 220], lighting: "afternoon" },
};

export default async function CapturePage({ searchParams }: { searchParams: Promise<{ shot?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { shot } = await searchParams;
  const s = shot ? SHOTS[shot] : undefined;
  if (!s) return <pre className="p-32">{Object.keys(SHOTS).join("\n")}</pre>;
  return <CaptureStage shot={s} />;
}
