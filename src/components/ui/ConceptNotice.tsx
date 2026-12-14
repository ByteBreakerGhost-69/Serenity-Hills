import type { ReactNode } from "react";
import { Info } from "lucide-react";

export function ConceptNotice({ children, tone = "light", className = "" }: { children: ReactNode; tone?: "light" | "dark"; className?: string }) {
  return (
    <div
      role="note"
      className={`flex gap-3 rounded-[2px] border px-4 py-3 text-[0.82rem] leading-relaxed ${
        tone === "dark" ? "border-paper/20 bg-paper/5 text-paper/80" : "border-bronze/40 bg-limestone-soft/50 text-ink/80"
      } ${className}`}
    >
      <Info className={`mt-0.5 h-4 w-4 shrink-0 ${tone === "dark" ? "text-limestone" : "text-bronze-text"}`} aria-hidden />
      <div>{children}</div>
    </div>
  );
}
