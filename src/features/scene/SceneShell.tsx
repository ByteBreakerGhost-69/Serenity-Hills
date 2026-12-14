"use client";

import { Component, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { AlertTriangle, Loader2, MonitorX, RefreshCw } from "lucide-react";
import { detectWebGL } from "./quality";

let webglCache: boolean | null = null;
const noop = () => () => {};

/** null selama SSR/hidrasi; boolean setelah dicek di klien. Dapat dipaksa off dengan ?webgl=0 untuk uji fallback. */
export function useWebGLSupport(): boolean | null {
  return useSyncExternalStore(
    noop,
    () => {
      if (webglCache === null) {
        const forcedOff = new URLSearchParams(window.location.search).get("webgl") === "0";
        webglCache = forcedOff ? false : detectWebGL();
      }
      return webglCache;
    },
    () => null,
  );
}

export function useInView<T extends Element>(rootMargin = "200px") {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin]);
  return { ref, inView };
}

export class SceneErrorBoundary extends Component<{ children: ReactNode; fallback: (reset: () => void) => ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error) {
    // Tidak ada data pribadi yang dicatat; hanya pesan error teknis untuk debugging.
    console.warn("[scene] gagal dirender:", error.message);
  }
  render() {
    if (this.state.error) return this.props.fallback(() => this.setState({ error: null }));
    return this.props.children;
  }
}

export function SceneStatus({
  kind,
  title,
  message,
  onRetry,
  children,
}: {
  kind: "loading" | "error" | "unsupported";
  title: string;
  message?: string;
  onRetry?: () => void;
  children?: ReactNode;
}) {
  const Icon = kind === "loading" ? Loader2 : kind === "error" ? AlertTriangle : MonitorX;
  return (
    <div
      role={kind === "loading" ? "status" : "alert"}
      className="on-dark absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-ink/80 p-6 text-center text-paper backdrop-blur-sm"
    >
      <Icon className={`h-7 w-7 text-limestone ${kind === "loading" ? "animate-spin motion-reduce:animate-none" : ""}`} aria-hidden />
      <p className="display text-2xl">{title}</p>
      {message && <p className="max-w-md text-sm leading-relaxed text-paper/75">{message}</p>}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-[2px] border border-paper/60 px-4 text-sm font-semibold hover:bg-paper hover:text-ink"
        >
          <RefreshCw className="h-4 w-4" aria-hidden /> Coba muat ulang 3D
        </button>
      )}
      {children}
    </div>
  );
}
