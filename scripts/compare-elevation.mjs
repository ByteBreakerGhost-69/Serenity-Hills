// Membandingkan render ortografis villa dengan tampak blueprint (docs/elevation-spec.md).
// Pemakaian: node scripts/compare-elevation.mjs [baseUrl]   (dev server harus berjalan)
// Hasil: artifacts/compare/{front,side}-{render,overlay,side-by-side}.png + report.json
import { chromium } from "@playwright/test";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const base = process.argv[2] ?? "http://localhost:3000";
const OUT = "artifacts/compare";
const VIEW_W = 1600;
const VIEW_H = 700;
const WORLD_W = 40; // harus sama dengan shot front-ortho / side-ortho di src/app/capture/page.tsx
const CENTER_Y = 6;
const PX_PER_M = VIEW_W / WORLD_W;
const GROUND_SCREEN_Y = VIEW_H / 2 + CENTER_Y * PX_PER_M;
const BG = [0xe7, 0xe4, 0xdc];

const spec = JSON.parse(await readFile("scripts/blender/elevation-spec.json", "utf8"));
const mPerPx = spec.normalization.metersPerPx;
const t = spec.targetsM;

const views = {
  front: {
    shot: "front-ortho",
    el: spec.front,
    // Target siluet: lebar teritis terukur (dinormalkan) dan versi yang dibatasi kavling, tinggi bubungan tertinggi.
    targets: { widthMeasured: t.mainEaveWidthMeasured, widthClamped: t.wallWidth + 2 * t.mainEaveOverhangClamped, height: t.centralRidge },
  },
  side: {
    shot: "side-ortho",
    el: spec.side,
    targets: { widthMeasured: t.canopyWidth, widthClamped: t.canopyWidth, height: t.centralRidge },
  },
};

const dataUri = async (file, mime = "image/png") => `data:${mime};base64,${(await readFile(file)).toString("base64")}`;

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"] });
const report = { generatedAt: new Date().toISOString(), base, metersPerPx: mPerPx, views: {} };

for (const [name, v] of Object.entries(views)) {
  // 1. Render ortografis dari rute capture
  const page = await browser.newPage({ viewport: { width: VIEW_W, height: VIEW_H }, deviceScaleFactor: 1 });
  await page.goto(`${base}/capture?shot=${v.shot}`, { waitUntil: "networkidle" });
  await page.waitForSelector('[data-capture-ready="1"]', { timeout: 120000 });
  await page.waitForSelector('html[data-villa-glb="ready"]', { timeout: 60000 });
  await page.waitForTimeout(600);
  const renderFile = path.join(OUT, `${name}-render.png`);
  await page.screenshot({ path: renderFile });
  await page.close();

  // 2. Posisi crop elevasi di layar: sumbu tengah → x tengah, garis tanah → y tanah dunia
  const scale = mPerPx * PX_PER_M;
  const [ox, oy] = v.el.crop.originPx;
  const elLeft = VIEW_W / 2 - (v.el.centerXPx - ox) * scale;
  const elTop = GROUND_SCREEN_Y - (v.el.groundYPx - oy) * scale;
  const render = await dataUri(renderFile);
  const elevation = await dataUri(v.el.crop.file);

  const comp = await browser.newPage({ viewport: { width: VIEW_W * 2, height: VIEW_H }, deviceScaleFactor: 1 });
  await comp.setContent(`<body style="margin:0;background:#e7e4dc">
    <style>
      .frame{position:absolute;top:0;width:${VIEW_W}px;height:${VIEW_H}px;overflow:hidden}
      .el{position:absolute;left:${elLeft}px;top:${elTop}px;transform-origin:0 0;transform:scale(${scale})}
      .lines{filter:grayscale(1) invert(1) contrast(1.8) brightness(1.05);mix-blend-mode:multiply;opacity:.7}
      .tag{position:absolute;left:12px;top:10px;font:600 16px system-ui;color:#101b2b;background:#fff8;padding:2px 6px}
    </style>
    <div class="frame" id="overlay" style="left:0">
      <img src="${render}" style="position:absolute;inset:0">
      <img class="el lines" src="${elevation}">
      <div class="tag">${name}: render + garis elevasi (ternormalisasi)</div>
    </div>
    <div class="frame" style="left:${VIEW_W}px">
      <img class="el" src="${elevation}">
      <div class="tag">${name}: elevasi blueprint, skala & posisi yang sama</div>
    </div></body>`);
  await comp.waitForTimeout(300);
  await comp.screenshot({ path: path.join(OUT, `${name}-overlay.png`), clip: { x: 0, y: 0, width: VIEW_W, height: VIEW_H } });
  await comp.screenshot({ path: path.join(OUT, `${name}-side-by-side.png`) });

  // 3. Ukur siluet model (piksel yang bukan latar)
  const bbox = await comp.evaluate(
    async ({ src, bg }) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const { data, width, height } = ctx.getImageData(0, 0, c.width, c.height);
      let minX = width, minY = height, maxX = -1, maxY = -1;
      for (let y = 0; y < height; y++)
        for (let x = 0; x < width; x++) {
          const i = (y * width + x) * 4;
          const d = Math.abs(data[i] - bg[0]) + Math.abs(data[i + 1] - bg[1]) + Math.abs(data[i + 2] - bg[2]);
          if (d > 24) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      return { minX, minY, maxX, maxY };
    },
    { src: render, bg: BG },
  );
  await comp.close();

  const widthM = (bbox.maxX - bbox.minX + 1) / PX_PER_M;
  const topM = (GROUND_SCREEN_Y - bbox.minY) / PX_PER_M;
  const dev = (a, b) => +((a - b) / b).toFixed(4);
  report.views[name] = {
    silhouetteM: { width: +widthM.toFixed(2), height: +topM.toFixed(2), leftX: +((bbox.minX - VIEW_W / 2) / PX_PER_M).toFixed(2), rightX: +((bbox.maxX - VIEW_W / 2) / PX_PER_M).toFixed(2) },
    targetsM: v.targets,
    deviation: {
      widthVsMeasured: dev(widthM, v.targets.widthMeasured),
      widthVsClamped: dev(widthM, v.targets.widthClamped),
      height: dev(topM, v.targets.height),
    },
    pass: Math.abs(dev(widthM, v.targets.widthClamped)) <= spec.passCriteria.silhouetteWidthHeightMaxDeviation &&
      Math.abs(dev(topM, v.targets.height)) <= spec.passCriteria.silhouetteWidthHeightMaxDeviation,
  };
  console.log(name, JSON.stringify(report.views[name]));
}

await browser.close();
await writeFile(path.join(OUT, "report.json"), JSON.stringify(report, null, 2));
console.log(`\nDisimpan di ${OUT}/ (bay, tingkat atap, portico, dan balkon dinilai visual dari overlay).`);
