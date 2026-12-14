import type { Measurement } from "@/content/types";

const nf = new Intl.NumberFormat("id-ID");

const UNIT: Record<Measurement["unit"], string> = { m2: "m²", m: "m", unit: "unit", ha: "ha" };

/** Format angka sesuai konvensi Indonesia; mempertahankan penanda perkiraan (±). */
export function formatMeasurement(m: Measurement): string {
  const prefix = m.qualifier === "approximately" ? (m.unit === "m2" ? "±" : "± ") : "";
  return `${prefix}${nf.format(m.value)} ${UNIT[m.unit]}`.replace("± ", "±");
}

export function formatNumber(n: number): string {
  return nf.format(n);
}
