import type { ContentStatus } from "@/content/types";
import { STATUS_META } from "@/content/site";

const STYLE: Record<ContentStatus, string> = {
  confirmed: "border-forest/40 bg-forest/10 text-forest",
  concept: "border-bronze/50 bg-bronze/10 text-bronze-text",
  illustrative: "border-slate/40 bg-slate/10 text-slate",
  placeholder: "border-ink/25 bg-ink/5 text-ink/70",
};

const SYMBOL: Record<ContentStatus, string> = {
  confirmed: "●",
  concept: "◐",
  illustrative: "◇",
  placeholder: "○",
};

export function StatusChip({
  status,
  label,
  tone = "light",
  className = "",
}: {
  status: ContentStatus;
  label?: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  const meta = STATUS_META[status];
  const dark = "border-paper/30 bg-paper/10 text-paper";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.12em] ${tone === "dark" ? dark : STYLE[status]} ${className}`}
      title={meta.description}
    >
      <span aria-hidden>{SYMBOL[status]}</span>
      {label ?? meta.label}
    </span>
  );
}
