import { readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MODEL_ASSUMPTIONS } from "@/content/villa";

/** Membaca chunk JSON GLB tanpa three (header 12 byte + chunk JSON). */
function readGlbJson(file: string) {
  const buf = readFileSync(file);
  expect(buf.toString("ascii", 0, 4)).toBe("glTF");
  const len = buf.readUInt32LE(12);
  expect(buf.toString("ascii", 16, 20)).toBe("JSON");
  return JSON.parse(buf.toString("utf8", 20, 20 + len)) as {
    nodes: { name?: string; mesh?: number }[];
    meshes: unknown[];
    extensionsUsed?: string[];
  };
}

const GLB = path.join(process.cwd(), "public/models/villa/villa.glb");
const NAME = /^(GF|FF|ROOF)__(base|lower|upper|pier)__(plaster|stone|roof|fascia|frame|glass|timber|slab|railglass)(_box)?$/;

describe("GLB villa (kontrak dengan VillaModel)", () => {
  const gltf = readGlbJson(GLB);
  const names = gltf.nodes.filter((n) => n.mesh !== undefined).map((n) => n.name ?? "");

  it("semua node mesh mengikuti pola <GRUP>__<bagian>__<material>", () => {
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) expect(n, n).toMatch(NAME);
  });

  it("memiliki bagian yang dibutuhkan untuk switch lantai, potongan, dan urai", () => {
    for (const prefix of ["GF__base", "GF__lower", "GF__upper", "GF__pier", "FF__base", "FF__lower", "FF__upper", "ROOF__base"]) {
      expect(names.some((n) => n.startsWith(prefix)), prefix).toBe(true);
    }
  });

  it("memenuhi anggaran: ≤ 5 MB, < 100 mesh, kompresi meshopt (decoder lokal)", () => {
    expect(statSync(GLB).size).toBeLessThanOrEqual(5 * 1024 * 1024);
    expect(gltf.meshes.length).toBeLessThan(100);
    expect(gltf.extensionsUsed).toContain("EXT_meshopt_compression");
  });

  it("asumsi ketinggian mengikuti spesifikasi elevasi", () => {
    expect(MODEL_ASSUMPTIONS.plinthM).toBeCloseTo(0.61, 2);
    expect(MODEL_ASSUMPTIONS.plinthM + MODEL_ASSUMPTIONS.groundFloorHeightM).toBeCloseTo(4.91, 2);
    expect(MODEL_ASSUMPTIONS.plinthM + MODEL_ASSUMPTIONS.groundFloorHeightM + MODEL_ASSUMPTIONS.firstFloorHeightM).toBeCloseTo(8.52, 2);
  });
});
