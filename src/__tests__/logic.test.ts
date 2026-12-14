import { describe, expect, it } from "vitest";
import { validateInquiry } from "@/lib/validation/inquiry";
import { formatMeasurement } from "@/lib/format";
import { clampTransform, zoomAt } from "@/lib/usePanZoom";
import { filterResidences, RESIDENCES } from "@/content/residences";
import { wrapLabel } from "@/features/villa/FloorPlanSvg";

const base = { name: "Budi", email: "", whatsapp: "", interest: "villa", message: "", consent: true, website: "" };

describe("validasi formulir minat", () => {
  it("menolak tanpa kontak", () => {
    const r = validateInquiry(base);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.email).toMatch(/minimal salah satu/);
  });
  it("menerima email atau WhatsApp", () => {
    expect(validateInquiry({ ...base, email: "budi@example.test" }).ok).toBe(true);
    expect(validateInquiry({ ...base, whatsapp: "+62 812 3456 7890" }).ok).toBe(true);
  });
  it("menolak email/telepon tidak valid, tanpa persetujuan, atau honeypot terisi", () => {
    expect(validateInquiry({ ...base, email: "bukan-email" }).ok).toBe(false);
    expect(validateInquiry({ ...base, whatsapp: "abc" }).ok).toBe(false);
    expect(validateInquiry({ ...base, email: "a@b.co", consent: false }).ok).toBe(false);
    expect(validateInquiry({ ...base, email: "a@b.co", website: "spam" }).ok).toBe(false);
    expect(validateInquiry({ ...base, email: "a@b.co", message: "x".repeat(1001) }).ok).toBe(false);
  });
});

describe("format & utilitas", () => {
  it("format ukuran mempertahankan tanda perkiraan", () => {
    expect(formatMeasurement({ value: 650, unit: "m2", qualifier: "approximately", status: "illustrative" })).toBe("±650 m²");
    expect(formatMeasurement({ value: 1200, unit: "m2", status: "illustrative" })).toBe("1.200 m²");
    expect(formatMeasurement({ value: 2300, unit: "unit", qualifier: "approximately", status: "concept" })).toBe("±2.300 unit");
  });
  it("zoom ke titik menjaga titik tetap di tempat", () => {
    const t = zoomAt({ k: 1, x: 0, y: 0 }, 2, 100, 50);
    expect(t).toEqual({ k: 2, x: -100, y: -50 });
  });
  it("clamp membatasi skala", () => {
    expect(clampTransform({ k: 20, x: 0, y: 0 }, 400, 300, 1, 5).k).toBe(5);
    expect(clampTransform({ k: 0.2, x: 0, y: 0 }, 400, 300, 1, 5).k).toBe(1);
  });
  it("filter hunian", () => {
    expect(filterResidences(RESIDENCES, { category: "villa" })).toHaveLength(1);
    expect(filterResidences(RESIDENCES, { category: "all", explorerOnly: true })).toHaveLength(1);
    expect(filterResidences(RESIDENCES, { category: "townhouse", explorerOnly: true })).toHaveLength(0);
  });
  it("label denah dibungkus per kata", () => {
    expect(wrapLabel("Ruang Tamu (Double Height)", 12)).toEqual(["Ruang Tamu", "(Double", "Height)"]);
  });
});
