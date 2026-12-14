import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { FloorPlanSvg } from "@/features/villa/FloorPlanSvg";
import { RoomDirectory } from "@/features/villa/RoomDirectory";
import { FaqAccordion } from "@/features/faq/FaqAccordion";
import { StatusChip } from "@/components/ui/StatusChip";
import { FAQ } from "@/content/site";

describe("komponen interaktif", () => {
  it("denah 2D: klik & Enter memilih ruang, status dipilih diumumkan", () => {
    const onSelect = vi.fn();
    const { rerender } = render(<FloorPlanSvg floor="GF" selectedRoomId={null} onSelect={onSelect} title="Denah" />);
    fireEvent.click(screen.getByRole("button", { name: "Ruang Makan" }));
    expect(onSelect).toHaveBeenCalledWith("GF-DINING");
    fireEvent.keyDown(screen.getByRole("button", { name: "Foyer" }), { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith("GF-FOYER");
    rerender(<FloorPlanSvg floor="GF" selectedRoomId="GF-DINING" onSelect={onSelect} title="Denah" />);
    expect(screen.getByRole("button", { name: "Ruang Makan (dipilih)" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("denah lantai 2 tidak menampilkan ruang lantai 1 sebagai tombol", () => {
    render(<FloorPlanSvg floor="FF" selectedRoomId={null} title="Denah" />);
    expect(screen.queryByRole("button", { name: "Garasi (4 Mobil)" })).toBeNull();
    expect(screen.getByRole("button", { name: "Kamar Utama" })).toBeTruthy();
  });

  it("direktori ruang memanggil onSelect dengan ID stabil", () => {
    const onSelect = vi.fn();
    render(<RoomDirectory selectedRoomId="FF-VOID" onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: /Ruang Ibadah/ }));
    expect(onSelect).toHaveBeenCalledWith("FF-PRAYER-ROOM");
    expect(screen.getByRole("button", { name: /Void/ }).getAttribute("aria-pressed")).toBe("true");
  });

  it("FAQ accordion membuka/menutup dengan aria-expanded", () => {
    render(<FaqAccordion items={FAQ} />);
    const second = screen.getByRole("button", { name: FAQ[1].question });
    expect(second.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(second);
    expect(second.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText(FAQ[1].answer)).toBeTruthy();
  });

  it("status chip menampilkan label teks, bukan hanya warna", () => {
    render(<StatusChip status="concept" />);
    expect(screen.getByText("Rencana konsep")).toBeTruthy();
  });
});
