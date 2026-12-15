// Mengekspor data ruang (sumber tunggal: src/content/villa.ts) ke JSON untuk skrip Blender.
// Pemakaian: node scripts/blender/export-rooms.mjs   (Node ≥ 22.18 membaca TypeScript secara langsung)
import { writeFile } from "node:fs/promises";

const villa = await import("../../src/content/villa.ts");
const out = {
  $comment: "DIHASILKAN dari src/content/villa.ts oleh scripts/blender/export-rooms.mjs — jangan diedit manual.",
  plot: villa.PLOT,
  assumptions: villa.MODEL_ASSUMPTIONS,
  rooms: villa.VILLA_ROOMS.map((r) => ({ id: r.id, floor: r.floor, kind: r.kind, enclosed: r.enclosed, rect: r.rect })),
  stairs: villa.VILLA_STAIRS,
};
await writeFile(new URL("./rooms.json", import.meta.url), JSON.stringify(out, null, 2) + "\n");
console.log(`rooms.json: ${out.rooms.length} ruang, ${out.stairs.length} tangga`);
