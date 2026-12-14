import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "light";

const BASE =
  "group inline-flex items-center justify-center gap-2 rounded-[2px] px-6 py-3.5 text-[0.85rem] font-semibold tracking-wide transition-[background-color,color,border-color,transform] duration-200 ease-[var(--ease-out-soft)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 min-h-11";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-forest text-paper hover:bg-forest-deep",
  secondary: "border border-ink/80 text-ink hover:bg-ink hover:text-paper",
  ghost: "px-0 py-2 text-ink underline-offset-[6px] hover:underline",
  light: "border border-paper/70 text-paper hover:bg-paper hover:text-ink",
};

export function buttonClass(variant: Variant = "primary", extra = "") {
  return `${BASE} ${VARIANTS[variant]} ${extra}`;
}

export function LinkButton({
  href,
  variant = "primary",
  children,
  arrow = false,
  className = "",
  ...rest
}: { href: string; variant?: Variant; children: ReactNode; arrow?: boolean; className?: string } & Omit<
  ComponentProps<typeof Link>,
  "href" | "className"
>) {
  return (
    <Link href={href} className={buttonClass(variant, className)} {...rest}>
      {children}
      {arrow && (
        <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">
          →
        </span>
      )}
    </Link>
  );
}
