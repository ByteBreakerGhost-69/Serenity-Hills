import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  intro,
  as: Tag = "h2",
  tone = "light",
  align = "left",
  className = "",
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  as?: "h1" | "h2" | "h3";
  tone?: "light" | "dark";
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={`${align === "center" ? "mx-auto text-center" : ""} max-w-3xl ${className}`}>
      {eyebrow && (
        <p className={`eyebrow measure mb-4 ${tone === "dark" ? "text-limestone" : "text-bronze-text"}`}>{eyebrow}</p>
      )}
      <Tag data-animate="lines" className={`display text-[2.4rem] sm:text-5xl md:text-[3.6rem] ${tone === "dark" ? "text-paper" : "text-ink"}`}>
        {title}
      </Tag>
      {intro && (
        <div className={`mt-6 text-[1.02rem] leading-relaxed ${tone === "dark" ? "text-paper/75" : "text-ink/75"}`}>{intro}</div>
      )}
    </div>
  );
}
