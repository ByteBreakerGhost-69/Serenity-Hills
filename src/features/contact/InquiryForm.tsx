"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { FIELD_ORDER, INTEREST_OPTIONS, validateInquiry, type InquiryErrors, type InquiryInput } from "@/lib/validation/inquiry";

type Status = "idle" | "submitting" | "demo" | "error";

function FieldError({ errors, k }: { errors: InquiryErrors; k: keyof InquiryInput }) {
  if (!errors[k]) return null;
  return (
    <p id={`${k}-error`} className="mt-1.5 flex items-center gap-1.5 text-sm text-[#9b3b2f]">
      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
      {errors[k]}
    </p>
  );
}

const EMPTY: InquiryInput = { name: "", email: "", whatsapp: "", interest: "general", message: "", consent: false, website: "" };

export function InquiryForm({ initialInterest }: { initialInterest?: string | null }) {
  const valid = INTEREST_OPTIONS.some((o) => o.value === initialInterest);
  const [values, setValues] = useState<InquiryInput>({ ...EMPTY, interest: (valid ? initialInterest : "general") as InquiryInput["interest"] });
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const set = <K extends keyof InquiryInput>(k: K, v: InquiryInput[K]) => {
    setValues((s) => ({ ...s, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const focusFirstError = (errs: InquiryErrors) => {
    const first = FIELD_ORDER.find((f) => errs[f]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);
    const r = validateInquiry(values);
    if (!r.ok) {
      setErrors(r.errors);
      focusFirstError(r.errors);
      return;
    }
    setStatus("submitting");
    try {
      const res = await fetch("/api/inquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      const data = (await res.json()) as { ok: boolean; delivered?: boolean; errors?: InquiryErrors; error?: string };
      if (res.status === 422 && data.errors) {
        setErrors(data.errors);
        setStatus("idle");
        focusFirstError(data.errors);
        return;
      }
      if (!res.ok || !data.ok) throw new Error(data.error ?? "Gagal memproses formulir.");
      setStatus("demo");
      setTimeout(() => resultRef.current?.focus(), 30);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Gagal memproses formulir.");
      setStatus("error");
    }
  }

  if (status === "demo") {
    return (
      <div ref={resultRef} tabIndex={-1} role="status" className="rounded-[2px] border border-bronze/50 bg-paper p-8 outline-none">
        <CheckCircle2 className="h-8 w-8 text-forest" aria-hidden />
        <p className="display mt-4 text-3xl">Isian valid — mode demo</p>
        <p className="mt-3 leading-relaxed text-ink/80">
          <strong>Demo: formulir belum terhubung ke tim proyek.</strong> Data Anda telah divalidasi tetapi <strong>tidak dikirim</strong> dan{" "}
          <strong>tidak disimpan</strong> ke mana pun. Saluran kontak resmi akan diumumkan setelah dikonfirmasi pemilik proyek.
        </p>
        <button
          type="button"
          onClick={() => {
            setValues(EMPTY);
            setStatus("idle");
          }}
          className="mt-6 min-h-11 rounded-[2px] border border-ink/30 px-5 text-sm font-semibold hover:bg-limestone-soft"
        >
          Isi ulang formulir
        </button>
      </div>
    );
  }

  const field = "mt-2 block w-full rounded-[2px] border bg-paper px-4 py-3 text-base outline-none transition-colors focus:border-forest focus-visible:outline-2 focus-visible:outline-bronze";
  const errCls = (k: keyof InquiryInput) => (errors[k] ? "border-[#9b3b2f]" : "border-ink/20");
  const describedBy = (k: keyof InquiryInput, hint?: string) => [errors[k] ? `${k}-error` : null, hint].filter(Boolean).join(" ") || undefined;

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="flex flex-col gap-6" aria-describedby="form-demo-note">
      <p id="form-demo-note" className="rounded-[2px] border border-bronze/40 bg-limestone-soft/60 px-4 py-3 text-sm leading-relaxed">
        <strong>Mode demo.</strong> Formulir ini memvalidasi isian tetapi belum mengirim data ke tim proyek.
      </p>

      <div>
        <label htmlFor="name" className="text-sm font-semibold">Nama lengkap <span aria-hidden className="text-bronze-text">*</span></label>
        <input id="name" name="name" autoComplete="name" required aria-required="true" aria-invalid={!!errors.name} aria-describedby={describedBy("name")} value={values.name} onChange={(e) => set("name", e.target.value)} className={`${field} ${errCls("name")}`} />
        <FieldError errors={errors} k="name" />
      </div>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-semibold">Kontak <span className="font-normal text-slate">— isi minimal salah satu</span></legend>
        <div>
          <label htmlFor="email" className="text-sm">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" inputMode="email" aria-invalid={!!errors.email} aria-describedby={describedBy("email")} value={values.email} onChange={(e) => set("email", e.target.value)} className={`${field} ${errCls("email")}`} />
          <FieldError errors={errors} k="email" />
        </div>
        <div>
          <label htmlFor="whatsapp" className="text-sm">WhatsApp</label>
          <input id="whatsapp" name="whatsapp" type="tel" autoComplete="tel" inputMode="tel" placeholder="+62 …" aria-invalid={!!errors.whatsapp} aria-describedby={describedBy("whatsapp")} value={values.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} className={`${field} ${errCls("whatsapp")}`} />
          <FieldError errors={errors} k="whatsapp" />
        </div>
      </fieldset>

      <div>
        <label htmlFor="interest" className="text-sm font-semibold">Minat <span aria-hidden className="text-bronze-text">*</span></label>
        <select id="interest" name="interest" aria-invalid={!!errors.interest} aria-describedby={describedBy("interest")} value={values.interest} onChange={(e) => set("interest", e.target.value as InquiryInput["interest"])} className={`${field} ${errCls("interest")}`}>
          {INTEREST_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <FieldError errors={errors} k="interest" />
      </div>

      <div>
        <label htmlFor="message" className="text-sm font-semibold">Pesan <span className="font-normal text-slate">(opsional)</span></label>
        <textarea id="message" name="message" rows={5} maxLength={1000} aria-invalid={!!errors.message} aria-describedby={describedBy("message", "message-count")} value={values.message} onChange={(e) => set("message", e.target.value)} className={`${field} ${errCls("message")} resize-y`} />
        <p id="message-count" className="mt-1 text-right text-xs text-slate tabular">{values.message.length} / 1.000</p>
        <FieldError errors={errors} k="message" />
      </div>

      {/* Honeypot — tersembunyi dari pengguna & pembaca layar */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={(e) => set("website", e.target.value)} />
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed">
          <input type="checkbox" name="consent" checked={values.consent} aria-invalid={!!errors.consent} aria-describedby={describedBy("consent")} onChange={(e) => set("consent", e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[var(--color-forest)]" />
          <span>
            Saya memahami bahwa data ini hanya akan digunakan untuk menanggapi minat saya terhadap Serenity Hills, sesuai{" "}
            <Link href="/privacy" className="font-semibold underline underline-offset-4">catatan privasi</Link>. <span aria-hidden className="text-bronze-text">*</span>
          </span>
        </label>
        <FieldError errors={errors} k="consent" />
      </div>

      {status === "error" && serverError && (
        <p role="alert" className="flex items-center gap-2 rounded-[2px] border border-[#9b3b2f]/40 bg-[#9b3b2f]/5 px-4 py-3 text-sm text-[#9b3b2f]">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden /> {serverError} Silakan coba lagi.
        </p>
      )}

      <button type="submit" disabled={status === "submitting"} className="inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-[2px] bg-forest px-8 text-sm font-semibold text-paper transition-colors hover:bg-forest-deep disabled:cursor-wait disabled:opacity-70">
        {status === "submitting" && <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden />}
        {status === "submitting" ? "Memvalidasi…" : "Kirim minat (demo)"}
      </button>
    </form>
  );
}
