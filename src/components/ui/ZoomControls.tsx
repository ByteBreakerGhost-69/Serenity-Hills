"use client";

import { Maximize2, Minus, Plus, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";

export function IconButton({
  label,
  onClick,
  children,
  pressed,
  className = "",
  tone = "light",
  disabled,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  pressed?: boolean;
  className?: string;
  tone?: "light" | "dark";
  disabled?: boolean;
}) {
  const base =
    "inline-flex h-10 min-w-10 shrink-0 whitespace-nowrap items-center justify-center gap-1.5 rounded-[2px] px-2.5 text-xs font-semibold transition-colors duration-150 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95";
  const light = pressed ? "bg-ink text-paper" : "bg-paper/95 text-ink hover:bg-limestone-soft";
  const dark = pressed ? "bg-paper text-ink" : "bg-ink/70 text-paper hover:bg-ink";
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${tone === "dark" ? dark : light} ${className}`}
    >
      {children}
    </button>
  );
}

export function ZoomControls({
  onZoomIn,
  onZoomOut,
  onReset,
  onFullscreen,
  className = "",
}: {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  onFullscreen?: () => void;
  className?: string;
}) {
  return (
    <div className={`flex flex-col overflow-hidden rounded-[2px] border border-ink/10 shadow-sm ${className}`} role="group" aria-label="Kontrol zoom">
      <IconButton label="Perbesar" onClick={onZoomIn}>
        <Plus className="h-4 w-4" aria-hidden />
      </IconButton>
      <IconButton label="Perkecil" onClick={onZoomOut} className="border-t border-ink/10">
        <Minus className="h-4 w-4" aria-hidden />
      </IconButton>
      <IconButton label="Pas ke layar / reset tampilan" onClick={onReset} className="border-t border-ink/10">
        <RotateCcw className="h-4 w-4" aria-hidden />
      </IconButton>
      {onFullscreen && (
        <IconButton label="Buka tampilan penuh" onClick={onFullscreen} className="border-t border-ink/10">
          <Maximize2 className="h-4 w-4" aria-hidden />
        </IconButton>
      )}
    </div>
  );
}
