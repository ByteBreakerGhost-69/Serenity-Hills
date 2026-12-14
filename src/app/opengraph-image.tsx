import { ImageResponse } from "next/og";

export const alt = "Serenity Hills — Immersive Estate Experience (konsep)";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#101B2B", color: "#F2EFE7", padding: 72, fontFamily: "serif" }}>
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 6, color: "#C9BDA9" }}>IMMERSIVE ESTATE · KONSEP</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 120, letterSpacing: 4 }}>Serenity Hills</div>
          <div style={{ fontSize: 40, fontStyle: "italic", color: "#C9BDA9", marginTop: 8 }}>Luxury living in perfect harmony</div>
        </div>
        <div style={{ display: "flex", fontSize: 22, color: "#A68A62" }}>Masterplan interaktif · Private Villa 3D · Denah lantai</div>
      </div>
    ),
    size,
  );
}
