"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

export interface PanZoomTransform {
  k: number;
  x: number;
  y: number;
}

export function clampTransform(t: PanZoomTransform, w: number, h: number, minK: number, maxK: number): PanZoomTransform {
  const k = Math.min(maxK, Math.max(minK, t.k));
  // Konten berukuran w×h pada skala 1; izinkan geser hingga tepi konten masih terlihat sebagian.
  const slackX = w * 0.35;
  const slackY = h * 0.35;
  const minX = Math.min(0, w - w * k) - slackX;
  const minY = Math.min(0, h - h * k) - slackY;
  const maxX = Math.max(0, w - w * k) + slackX;
  const maxY = Math.max(0, h - h * k) + slackY;
  return { k, x: Math.min(maxX, Math.max(minX, t.x)), y: Math.min(maxY, Math.max(minY, t.y)) };
}

/** Zoom ke titik (cx, cy) pada koordinat container. */
export function zoomAt(t: PanZoomTransform, factor: number, cx: number, cy: number): PanZoomTransform {
  const k = t.k * factor;
  return { k, x: cx - (cx - t.x) * (k / t.k), y: cy - (cy - t.y) * (k / t.k) };
}

/**
 * Pan/zoom generik untuk denah, masterplan, dan lightbox.
 * - Drag (mouse/pen/satu jari) untuk geser; dua jari untuk pinch.
 * - Roda mouse memperbesar hanya setelah peta diaktifkan (klik/fokus) atau dengan Ctrl/⌘,
 *   agar scroll halaman tidak dibajak.
 * - Keyboard: panah untuk geser, +/− untuk zoom, 0 untuk reset.
 */
export function usePanZoom(ref: RefObject<HTMLDivElement | null>, { minK = 1, maxK = 6 }: { minK?: number; maxK?: number } = {}) {
  const [t, setT] = useState<PanZoomTransform>({ k: 1, x: 0, y: 0 });
  const [active, setActive] = useState(false);
  const [hint, setHint] = useState(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const last = useRef<{ x: number; y: number; dist?: number } | null>(null);
  const moved = useRef(0);
  const hintTimer = useRef<number | null>(null);

  const size = useCallback(() => {
    const el = ref.current;
    return el ? { w: el.clientWidth, h: el.clientHeight } : { w: 1, h: 1 };
  }, [ref]);

  const apply = useCallback(
    (fn: (prev: PanZoomTransform) => PanZoomTransform) =>
      setT((prev) => {
        const { w, h } = size();
        return clampTransform(fn(prev), w, h, minK, maxK);
      }),
    [minK, maxK, size],
  );

  const zoomBy = useCallback(
    (factor: number) => {
      const { w, h } = size();
      apply((prev) => zoomAt(prev, factor, w / 2, h / 2));
    },
    [apply, size],
  );

  const reset = useCallback(() => setT({ k: 1, x: 0, y: 0 }), []);

  /** Pusatkan titik konten (fraksi 0–1 dari lebar/tinggi) pada skala k. */
  const focusOn = useCallback(
    (fx: number, fy: number, k: number) => {
      const { w, h } = size();
      apply(() => ({ k, x: w / 2 - fx * w * k, y: h / 2 - fy * h * k }));
    },
    [apply, size],
  );

  // Wheel (non-passive agar bisa preventDefault ketika aktif)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!active && !e.ctrlKey && !e.metaKey) {
        setHint(true);
        if (hintTimer.current) window.clearTimeout(hintTimer.current);
        hintTimer.current = window.setTimeout(() => setHint(false), 1400);
        return;
      }
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018));
      apply((prev) => zoomAt(prev, factor, e.clientX - rect.left, e.clientY - rect.top));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [active, apply, ref]);

  // Nonaktifkan mode wheel saat klik di luar.
  useEffect(() => {
    if (!active) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setActive(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [active, ref]);

  useEffect(() => () => {
    if (hintTimer.current) window.clearTimeout(hintTimer.current);
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    setActive(true);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    moved.current = 0;
    const pts = [...pointers.current.values()];
    if (pts.length === 1) last.current = { x: e.clientX, y: e.clientY };
    if (pts.length === 2) {
      last.current = {
        x: (pts[0].x + pts[1].x) / 2,
        y: (pts[0].y + pts[1].y) / 2,
        dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y),
      };
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = [...pointers.current.values()];
    const prev = last.current;
    if (!prev) return;
    const el = ref.current;
    if (pts.length === 1) {
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      moved.current += Math.abs(dx) + Math.abs(dy);
      if (moved.current > 4 && el && !el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId);
      last.current = { x: e.clientX, y: e.clientY };
      if (moved.current > 4) apply((p) => ({ ...p, x: p.x + dx, y: p.y + dy }));
    } else if (pts.length >= 2 && el) {
      const cx = (pts[0].x + pts[1].x) / 2;
      const cy = (pts[0].y + pts[1].y) / 2;
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const rect = el.getBoundingClientRect();
      const factor = prev.dist ? dist / prev.dist : 1;
      moved.current += 10;
      apply((p) => {
        const z = zoomAt(p, factor, cx - rect.left, cy - rect.top);
        return { ...z, x: z.x + (cx - prev.x), y: z.y + (cy - prev.y) };
      });
      last.current = { x: cx, y: cy, dist };
    }
  };

  const endPointer = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    const pts = [...pointers.current.values()];
    last.current = pts.length === 1 ? { x: pts[0].x, y: pts[0].y } : null;
  };

  /** Batalkan klik jika pengguna sebenarnya sedang menggeser. */
  const onClickCapture = (e: React.MouseEvent) => {
    if (moved.current > 6) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    const step = 60;
    const keyMap: Record<string, () => void> = {
      ArrowLeft: () => apply((p) => ({ ...p, x: p.x + step })),
      ArrowRight: () => apply((p) => ({ ...p, x: p.x - step })),
      ArrowUp: () => apply((p) => ({ ...p, y: p.y + step })),
      ArrowDown: () => apply((p) => ({ ...p, y: p.y - step })),
      "+": () => zoomBy(1.25),
      "=": () => zoomBy(1.25),
      "-": () => zoomBy(0.8),
      "0": reset,
    };
    const fn = keyMap[e.key];
    if (fn) {
      e.preventDefault();
      fn();
    }
  };

  return {
    transform: t,
    style: { transform: `translate(${t.x}px, ${t.y}px) scale(${t.k})`, transformOrigin: "0 0" } as React.CSSProperties,
    zoomIn: () => zoomBy(1.35),
    zoomOut: () => zoomBy(1 / 1.35),
    reset,
    focusOn,
    hint,
    active,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endPointer,
      onPointerCancel: endPointer,
      onClickCapture,
      onKeyDown,
      onFocus: () => setActive(true),
    },
  };
}
