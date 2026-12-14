import { z } from "zod";

export const INTEREST_OPTIONS = [
  { value: "villa", label: "Villa" },
  { value: "townhouse", label: "Townhouse" },
  { value: "apartment", label: "Apartemen" },
  { value: "general", label: "Pertanyaan umum" },
] as const;

const phoneRe = /^\+?[0-9][0-9\s-]{7,17}$/;

/** Skema bersama klien & server. Data minimal sesuai docs/12-security-and-privacy.md. */
export const inquirySchema = z
  .object({
    name: z.string().trim().min(2, "Nama minimal 2 karakter.").max(80, "Nama maksimal 80 karakter."),
    email: z
      .string()
      .trim()
      .max(120, "Email terlalu panjang.")
      .refine((v) => v === "" || z.email().safeParse(v).success, "Format email tidak valid."),
    whatsapp: z
      .string()
      .trim()
      .refine((v) => v === "" || phoneRe.test(v), "Nomor WhatsApp hanya berisi angka, spasi, tanda + atau - (8–18 digit)."),
    interest: z.enum(["villa", "townhouse", "apartment", "general"], { error: "Pilih salah satu minat." }),
    message: z.string().trim().max(1000, "Pesan maksimal 1.000 karakter."),
    consent: z.boolean({ error: "Persetujuan diperlukan untuk melanjutkan." }).refine((v) => v === true, "Persetujuan diperlukan untuk melanjutkan."),
    /** Honeypot anti-spam: harus kosong. */
    website: z.string().max(0).optional(),
  })
  .superRefine((v, ctx) => {
    if (!v.email && !v.whatsapp) {
      ctx.addIssue({ code: "custom", path: ["email"], message: "Isi email atau nomor WhatsApp (minimal salah satu)." });
    }
  });

export type InquiryInput = z.input<typeof inquirySchema>;
export type InquiryErrors = Partial<Record<keyof InquiryInput, string>>;

export function validateInquiry(data: unknown): { ok: true; value: z.output<typeof inquirySchema> } | { ok: false; errors: InquiryErrors } {
  const r = inquirySchema.safeParse(data);
  if (r.success) return { ok: true, value: r.data };
  const errors: InquiryErrors = {};
  for (const issue of r.error.issues) {
    const key = issue.path[0] as keyof InquiryInput | undefined;
    if (key && !errors[key]) errors[key] = issue.message;
  }
  return { ok: false, errors };
}

export const FIELD_ORDER: (keyof InquiryInput)[] = ["name", "email", "whatsapp", "interest", "message", "consent"];
