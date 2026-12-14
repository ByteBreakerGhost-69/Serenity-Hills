import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { AMENITIES, DISTRICTS, getAmenity, pointInPolygon, polygonCentroid } from "@/content/estate";
import { GALLERY } from "@/content/gallery";
import { RESIDENCES, getResidence } from "@/content/residences";
import { VILLA_ROOMS, getRoom } from "@/content/villa";

const STATUSES = ["confirmed", "concept", "illustrative", "placeholder"];

describe("integritas data konten", () => {
  it("ID ruang unik dan mengikuti skema GF-/FF-", () => {
    const ids = VILLA_ROOMS.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const r of VILLA_ROOMS) {
      expect(r.id.startsWith(`${r.floor}-`)).toBe(true);
      expect(r.geometryAccuracy).toBe("approximate");
      expect(r.status).not.toBe("confirmed");
    }
  });

  it("memuat ID ruang yang dicantumkan docs/06", () => {
    const required = [
      "GF-LIVING-FAMILY", "GF-LIVING-FORMAL", "GF-DINING", "GF-GUEST-BEDROOM", "GF-GUEST-BATH", "GF-KITCHEN-CLEAN",
      "GF-KITCHEN-SERVICE", "GF-STUDIO", "GF-LAUNDRY", "GF-STORAGE", "GF-FOYER", "GF-GARAGE", "GF-FRONT-TERRACE",
      "GF-REAR-TERRACE", "FF-PRIMARY-BEDROOM", "FF-WALK-IN-CLOSET", "FF-PRIMARY-BATH", "FF-PRAYER-ROOM",
      "FF-FAMILY-LOUNGE", "FF-BEDROOM-2", "FF-BEDROOM-3", "FF-VOID", "FF-BALCONY",
    ];
    for (const id of required) expect(getRoom(id), id).toBeDefined();
  });

  it("ruang berada di dalam kavling 30 × 40 m", () => {
    for (const r of VILLA_ROOMS) {
      expect(r.rect.x).toBeGreaterThanOrEqual(0);
      expect(r.rect.z).toBeGreaterThanOrEqual(0);
      expect(r.rect.x + r.rect.w).toBeLessThanOrEqual(30);
      expect(r.rect.z + r.rect.d).toBeLessThanOrEqual(40);
    }
  });

  it("relasi distrik ↔ hunian ↔ fasilitas valid", () => {
    const slugs = DISTRICTS.map((d) => d.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const d of DISTRICTS) {
      expect(STATUSES).toContain(d.status);
      expect(d.polygon.length).toBeGreaterThanOrEqual(3);
      for (const id of d.linkedResidenceIds) expect(RESIDENCES.some((r) => r.id === id), id).toBe(true);
      for (const id of d.linkedAmenityIds) expect(getAmenity(id), id).toBeDefined();
      expect(pointInPolygon(polygonCentroid(d.polygon), d.polygon)).toBe(true);
    }
    for (const a of AMENITIES) {
      expect(a.operationalStatus).not.toBe("active");
      if (a.districtId) expect(DISTRICTS.some((d) => d.id === a.districtId)).toBe(true);
    }
  });

  it("tidak ada harga / ketersediaan fiktif pada hunian", () => {
    for (const r of RESIDENCES) {
      expect(Object.keys(r)).not.toEqual(expect.arrayContaining(["price"]));
      expect(Object.keys(r)).not.toEqual(expect.arrayContaining(["availability"]));
      expect(JSON.stringify(r)).not.toMatch(/Rp\s?\d|IDR|terjual|sold out|stok terbatas/i);
      expect(getResidence(r.slug)).toBe(r);
    }
    expect(RESIDENCES.filter((r) => r.hasExplorer).map((r) => r.id)).toEqual(["private-villa"]);
  });

  it("setiap aset galeri ada di /public dan memiliki sumber & lisensi", () => {
    for (const g of GALLERY) {
      expect(existsSync(path.join(process.cwd(), "public", g.image.src)), g.image.src).toBe(true);
      expect(g.image.source.length).toBeGreaterThan(5);
      expect(g.image.license.length).toBeGreaterThan(5);
      expect(g.image.alt.length).toBeGreaterThan(10);
    }
    expect(existsSync(path.join(process.cwd(), "public/images/renders/hero-dusk.jpg"))).toBe(true);
  });
});
