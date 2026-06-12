"use client";

import { useTheme } from "next-themes";
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import type p5 from "p5";
import { getAlgorithm } from "@/art/registry";
import { clampParams, type AlgorithmSlug, type ParamValues } from "@/art/types";
import { createPrng } from "@/lib/prng";
import { cn } from "@/lib/utils";

export interface CanvasHostHandle {
  /** Download the current plate as a PNG file. */
  exportPng(filename?: string): void;
}

interface CanvasHostProps {
  slug: AlgorithmSlug;
  seed: string;
  params?: Partial<ParamValues>;
  /** false → render the finished print immediately (thumbnails). */
  animate?: boolean;
  /** Localized description announced to screen readers. */
  label: string;
  className?: string;
}

type PrintState = "idle" | "printing" | "done";

/**
 * The single React ↔ p5 bridge of the lab. Owns the p5 lifecycle: lazy
 * browser-only import, lazy start on first visibility, pause while offscreen
 * or in a hidden tab, full re-print on resize / theme / seed / param change,
 * static frame under prefers-reduced-motion, PNG export.
 */
export const CanvasHost = forwardRef<CanvasHostHandle, CanvasHostProps>(
  function CanvasHost({ slug, seed, params, animate = true, label, className }, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const instanceRef = useRef<p5 | null>(null);
    const stateRef = useRef<PrintState>("idle");
    // inView mirror for code that runs outside React's render cycle (the
    // async p5 creation callback) — state alone would be stale there.
    const inViewRef = useRef(true);
    const sizeRef = useRef<{ w: number; h: number } | null>(null);
    const [state, setState] = useState<PrintState>("idle");
    const [size, setSize] = useState<{ w: number; h: number } | null>(null);
    const [started, setStarted] = useState(false);
    const [inView, setInView] = useState(true);
    const [reducedMotion, setReducedMotion] = useState(false);
    const { resolvedTheme } = useTheme();

    const paramsKey = useMemo(() => JSON.stringify(params ?? {}), [params]);

    useEffect(() => {
      const media = window.matchMedia("(prefers-reduced-motion: reduce)");
      setReducedMotion(media.matches);
      const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    }, []);

    // Measure the container; re-print when its box meaningfully changes.
    // The first measurement commits immediately (so the plate starts without
    // delay); later ones are debounced so a continuous window drag doesn't
    // tear down and rebuild the p5 instance on every frame.
    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;
      let debounce: number | undefined;
      const observer = new ResizeObserver((entries) => {
        const box = entries[0].contentRect;
        const w = Math.round(box.width);
        const h = Math.round(box.height);
        if (w < 10 || h < 10) return;
        const commit = () => {
          sizeRef.current = { w, h };
          setSize((prev) =>
            prev && Math.abs(prev.w - w) < 4 && Math.abs(prev.h - h) < 4
              ? prev
              : { w, h },
          );
        };
        window.clearTimeout(debounce);
        if (!sizeRef.current) {
          commit();
        } else {
          debounce = window.setTimeout(commit, 200);
        }
      });
      observer.observe(el);
      return () => {
        window.clearTimeout(debounce);
        observer.disconnect();
      };
    }, []);

    // Start printing only once the plate scrolls near the viewport.
    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;
      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries[0].isIntersecting;
          inViewRef.current = visible;
          setInView(visible);
          if (visible) setStarted(true);
        },
        { rootMargin: "120px" },
      );
      observer.observe(el);
      return () => observer.disconnect();
    }, []);

    // Pause the press while offscreen or in a hidden tab; resume on return.
    useEffect(() => {
      const sync = () => {
        const instance = instanceRef.current;
        if (!instance || stateRef.current !== "printing") return;
        if (inView && !document.hidden) instance.loop();
        else instance.noLoop();
      };
      sync();
      document.addEventListener("visibilitychange", sync);
      return () => document.removeEventListener("visibilitychange", sync);
    }, [inView, state]);

    // Create (and re-create) the sketch.
    useEffect(() => {
      if (!started || !size) return;
      const el = containerRef.current;
      const algorithm = getAlgorithm(slug);
      if (!el || !algorithm) return;

      let cancelled = false;
      let instance: p5 | null = null;

      const update = (next: PrintState) => {
        stateRef.current = next;
        setState(next);
      };
      update("printing");

      // Wait one frame so a just-switched data-theme attribute has applied
      // before we read the ink tokens.
      const raf = requestAnimationFrame(() => {
        void import("p5").then(({ default: P5 }) => {
          if (cancelled) return;
          const styles = getComputedStyle(el);
          const palette = {
            bg: styles.getPropertyValue("--canvas-bg").trim() || "#ffffff",
            inks: [1, 2, 3, 4, 5].map(
              (i) => styles.getPropertyValue(`--art-${i}`).trim() || "#000000",
            ),
          };
          instance = new P5((p: p5) => {
            algorithm.sketch(p, {
              width: size.w,
              height: size.h,
              seed,
              params: clampParams(algorithm, params ?? {}),
              palette,
              prng: createPrng(`${slug}:${seed}`),
              animate: animate && !reducedMotion,
              onDone: () => {
                if (!cancelled) update("done");
              },
            });
          }, el);
          instanceRef.current = instance;
          // The viewport may have scrolled past (or the tab hidden) while
          // the dynamic import was in flight — apply the pause decision the
          // sync effect could not, because the instance didn't exist yet.
          if (!inViewRef.current || document.hidden) instance.noLoop();
        });
      });

      return () => {
        cancelled = true;
        cancelAnimationFrame(raf);
        instance?.remove();
        instanceRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [started, size, slug, seed, paramsKey, animate, reducedMotion, resolvedTheme]);

    useImperativeHandle(ref, () => ({
      exportPng(filename = `${slug}-${seed}.png`) {
        const canvas = containerRef.current?.querySelector("canvas");
        canvas?.toBlob((blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = filename;
          a.click();
          URL.revokeObjectURL(url);
        });
      },
    }));

    return (
      <div
        ref={containerRef}
        role="img"
        aria-label={label}
        aria-busy={state === "printing"}
        data-art-state={state}
        data-art-slug={slug}
        className={cn("relative overflow-hidden bg-canvas [&_canvas]:block", className)}
      />
    );
  },
);
