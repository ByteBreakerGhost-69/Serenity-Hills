import { describe, expect, it } from "vitest";
import { activeFloorFor, explorerReducer, explorerSearch, initialExplorerState } from "@/features/villa/explorer-state";

describe("state penjelajah villa", () => {
  it("membaca lantai & ruang dari URL", () => {
    expect(initialExplorerState({ floor: "2" }).viewMode).toBe("FF");
    const s = initialExplorerState({ room: "GF-DINING" });
    expect(s.viewMode).toBe("GF");
    expect(s.planFloor).toBe("GF");
    expect(s.selectedRoomId).toBe("GF-DINING");
    expect(initialExplorerState({ room: "BUKAN-RUANG" }).selectedRoomId).toBeNull();
  });

  it("memilih ruang memindahkan tampilan 3D & denah ke lantainya", () => {
    const s = explorerReducer(initialExplorerState(), { type: "selectRoom", id: "FF-PRIMARY-BEDROOM" });
    expect(s.viewMode).toBe("FF");
    expect(s.planFloor).toBe("FF");
    expect(s.cameraRequest.preset).toBe("focus");
    expect(explorerSearch(s)).toBe("?lantai=2&ruang=FF-PRIMARY-BEDROOM");
  });

  it("ganti lantai menghapus pilihan ruang dari lantai lain", () => {
    let s = explorerReducer(initialExplorerState(), { type: "selectRoom", id: "GF-GARAGE" });
    s = explorerReducer(s, { type: "setViewMode", mode: "FF" });
    expect(s.selectedRoomId).toBeNull();
    expect(s.planFloor).toBe("FF");
  });

  it("tab denah menyinkronkan lantai 3D saat sedang potongan", () => {
    let s = explorerReducer(initialExplorerState(), { type: "setViewMode", mode: "GF" });
    s = explorerReducer(s, { type: "setPlanFloor", floor: "FF" });
    expect(s.viewMode).toBe("FF");
  });

  it("reset mengembalikan tampilan rumah utuh", () => {
    let s = explorerReducer(initialExplorerState(), { type: "selectRoom", id: "GF-STUDIO" });
    s = explorerReducer(s, { type: "toggle", key: "cutaway" });
    s = explorerReducer(s, { type: "reset" });
    expect(s.viewMode).toBe("whole");
    expect(s.selectedRoomId).toBeNull();
    expect(s.cutaway).toBe(false);
    expect(explorerSearch(s)).toBe("");
  });

  it("lantai aktif untuk seleksi 3D", () => {
    expect(activeFloorFor("whole", false, false)).toBeNull();
    expect(activeFloorFor("whole", true, false)).toBe("FF");
    expect(activeFloorFor("GF", false, false)).toBe("GF");
  });

  it("hover ruang dibagi denah 2D & model 3D (ID sama)", () => {
    const s0 = initialExplorerState();
    expect(s0.hoveredRoomId).toBeNull();
    const s1 = explorerReducer(s0, { type: "hoverRoom", id: "GF-DINING" });
    expect(s1.hoveredRoomId).toBe("GF-DINING");
    // hover yang sama tidak membuat state baru (tidak memicu render ulang)
    expect(explorerReducer(s1, { type: "hoverRoom", id: "GF-DINING" })).toBe(s1);
  });

  it("urai otomatis hanya berlaku pada tampilan rumah utuh", () => {
    const whole = explorerReducer(initialExplorerState(), { type: "setExploded", value: true });
    expect(whole.exploded).toBe(true);
    const gf = initialExplorerState({ floor: "1" });
    expect(explorerReducer(gf, { type: "setExploded", value: true })).toBe(gf);
  });
});
