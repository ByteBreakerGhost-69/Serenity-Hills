// Membuat aset render orisinal dari model konseptual (dev server harus berjalan).
// Pemakaian: node scripts/capture-renders.mjs [baseUrl] [shot...]
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const base = process.argv[2] ?? "http://localhost:3000";
const only = process.argv.slice(3);
const SHOTS = {
  "hero-dusk": [1920, 1080],
  "villa-front": [1600, 1000],
  "villa-rear-pool": [1600, 1000],
  "villa-dusk": [1600, 1000],
  "villa-aerial": [1600, 1000],
  "villa-cutaway-gf": [1600, 1000],
  "villa-cutaway-ff": [1600, 1000],
  "villa-garden": [1600, 1000],
  "estate-aerial": [1600, 1000],
  "estate-park": [1600, 1000],
  "district-townhouses": [1600, 1000],
  "district-residences": [1600, 1000],
};

await mkdir("public/images/renders", { recursive: true });
const browser = await chromium.launch({ headless: true, args: ["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu-rasterization"] });
for (const [name, [w, h]] of Object.entries(SHOTS)) {
  if (only.length && !only.includes(name)) continue;
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.goto(`${base}/capture?shot=${name}`, { waitUntil: "networkidle" });
  await page.waitForSelector('[data-capture-ready="1"]', { timeout: 120000 });
  if (!name.startsWith("estate") && !name.startsWith("district")) await page.waitForSelector('html[data-villa-glb="ready"]', { timeout: 60000 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: `public/images/renders/${name}.jpg`, type: "jpeg", quality: 84 });
  console.log("saved", name);
  await page.close();
}
await browser.close();
