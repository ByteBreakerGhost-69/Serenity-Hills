import { NextResponse } from "next/server";
import { validateInquiry } from "@/lib/validation/inquiry";

/**
 * Endpoint formulir minat — MODE DEMO.
 * Memvalidasi input di server tetapi TIDAK meneruskan, menyimpan, atau mencatat isi pesan.
 * Pengiriman nyata (email/CRM/WhatsApp) memerlukan penyedia, kebijakan privasi, dan persetujuan pemilik
 * (lihat docs/12-security-and-privacy.md). INQUIRY_ENDPOINT_URL sengaja belum dipakai.
 */

const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, { count: number; start: number }>();

function rateLimited(key: string) {
  const now = Date.now();
  const h = hits.get(key);
  if (!h || now - h.start > WINDOW_MS) {
    hits.set(key, { count: 1, start: now });
    return false;
  }
  h.count += 1;
  return h.count > MAX_PER_WINDOW;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (rateLimited(ip)) {
    return NextResponse.json({ ok: false, error: "Terlalu banyak percobaan. Coba lagi dalam satu menit." }, { status: 429 });
  }
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > 8_000) return NextResponse.json({ ok: false, error: "Permintaan terlalu besar." }, { status: 413 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Format data tidak valid." }, { status: 400 });
  }
  const result = validateInquiry(body);
  if (!result.ok) return NextResponse.json({ ok: false, errors: result.errors }, { status: 422 });

  // Honeypot terisi → perlakukan seolah diterima tanpa memproses (tidak memberi sinyal ke bot).
  return NextResponse.json({ ok: true, delivered: false, mode: "demo" }, { status: 202 });
}
