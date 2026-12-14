// Pengukuran kasar payload JS/gambar & LCP lokal pada build produksi: node scripts/measure-perf.mjs http://localhost:3200
import { chromium } from "@playwright/test";
const b = await chromium.launch({ args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"] });
for (const r of ["/", "/estate/masterplan", "/residences/private-villa", "/faq"]) {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  let js = 0, img = 0;
  p.on("response", async (res) => {
    const t = res.request().resourceType();
    try { const len = (await res.body()).length; if (t === "script") js += len; if (t === "image") img += len; } catch {}
  });
  const t0 = Date.now();
  await p.goto("" + (process.argv[2] ?? "http://localhost:3200") + "" + r, { waitUntil: "load" });
  const lcp = await p.evaluate(() => new Promise((res) => { new PerformanceObserver((l) => { const e = l.getEntries(); res(Math.round(e[e.length - 1].startTime)); }).observe({ type: "largest-contentful-paint", buffered: true }); setTimeout(() => res(-1), 3000); }));
  await p.waitForTimeout(6000);
  console.log(r, "JS(after 6s idle):", (js / 1024).toFixed(0) + "KB", "img:", (img / 1024).toFixed(0) + "KB", "LCP(ms, local):", lcp, "load:", Date.now() - t0 - 6000);
  await p.close();
}
await b.close();
