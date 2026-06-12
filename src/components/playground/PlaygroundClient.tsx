"use client";

import { Download, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ALGORITHMS, getAlgorithm, plateNumber } from "@/art/registry";
import {
  clampParams,
  defaultsOf,
  type AlgorithmSlug,
  type ParamValues,
} from "@/art/types";
import { CanvasHost, type CanvasHostHandle } from "@/components/art/CanvasHost";
import { CopySettings } from "@/components/playground/CopySettings";
import { ParamControls } from "@/components/playground/ParamControls";
import { SeedField } from "@/components/playground/SeedField";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Dictionary } from "@/i18n/get-dictionary";
import { fill } from "@/lib/format";

const FALLBACK: AlgorithmSlug = "flow-field";

function readUrlState(): {
  slug: AlgorithmSlug;
  seed: string | null;
  params: Partial<ParamValues>;
} {
  const query = new URLSearchParams(window.location.search);
  const a = query.get("a") ?? "";
  const slug = getAlgorithm(a)?.slug ?? FALLBACK;
  const params: Partial<ParamValues> = {};
  for (const [key, value] of query.entries()) {
    if (key.startsWith("p_")) {
      const parsed = Number(value);
      if (Number.isFinite(parsed)) params[key.slice(2)] = parsed;
    }
  }
  return { slug, seed: query.get("seed"), params };
}

export function PlaygroundClient({ dict }: { dict: Dictionary }) {
  const [slug, setSlug] = useState<AlgorithmSlug>(FALLBACK);
  const [seed, setSeed] = useState("lab-session");
  const [params, setParams] = useState<ParamValues>(() =>
    defaultsOf(getAlgorithm(FALLBACK)!),
  );
  // The writer effect must not touch the URL until the recipe from the
  // address bar has been adopted AND has landed in state — otherwise the
  // mount-time write clobbers a shared link with defaults (and StrictMode's
  // second read would then adopt the clobbered URL).
  const [adopted, setAdopted] = useState(false);
  const canvasRef = useRef<CanvasHostHandle>(null);

  const algorithm = getAlgorithm(slug)!;
  const entry = dict.algorithms[slug];

  // Adopt the recipe from the address bar once on mount. The URL is an
  // external system that only becomes readable after hydration, so this
  // one-shot sync effect is intentional.
  useEffect(() => {
    const urlState = readUrlState();
    const target = getAlgorithm(urlState.slug)!;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSlug(urlState.slug);
    if (urlState.seed) setSeed(urlState.seed);
    setParams(clampParams(target, { ...defaultsOf(target), ...urlState.params }));
    setAdopted(true);
  }, []);

  // The address bar always holds the full recipe (only non-defaults).
  // Trailing debounce keeps Safari's history rate limit out of reach when a
  // held arrow key commits a slider value per key repeat.
  useEffect(() => {
    if (!adopted) return;
    const handle = window.setTimeout(() => {
      const url = new URL(window.location.href);
      url.search = "";
      url.searchParams.set("a", slug);
      url.searchParams.set("seed", seed);
      for (const spec of algorithm.params) {
        const value = params[spec.key];
        if (value !== undefined && value !== spec.default) {
          url.searchParams.set(`p_${spec.key}`, String(value));
        }
      }
      window.history.replaceState(null, "", url);
    }, 300);
    return () => window.clearTimeout(handle);
  }, [adopted, slug, seed, params, algorithm]);

  const switchAlgorithm = (next: string) => {
    const target = getAlgorithm(next);
    if (!target) return;
    setSlug(target.slug);
    setParams(defaultsOf(target));
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="space-y-8">
        <div className="space-y-2">
          <label htmlFor="playground-algorithm" className="lab-label block">
            {dict.playground.algorithm}
          </label>
          <Select
            value={slug}
            onValueChange={(value) => value && switchAlgorithm(value)}
          >
            <SelectTrigger id="playground-algorithm" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ALGORITHMS.map((a) => (
                <SelectItem key={a.slug} value={a.slug}>
                  <span className="font-mono text-xs text-muted-foreground">
                    {plateNumber(a.slug)}
                  </span>{" "}
                  {dict.algorithms[a.slug].title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <SeedField
          seed={seed}
          label={dict.common.seed}
          placeholder={dict.artwork.seedPlaceholder}
          regenerateLabel={dict.common.regenerate}
          onChange={setSeed}
        />

        <section className="space-y-4">
          <h2 className="lab-label">{dict.playground.controls}</h2>
          <ParamControls
            specs={algorithm.params}
            values={params}
            labels={dict.params}
            onCommit={(key, value) =>
              setParams((prev) => ({ ...prev, [key]: value }))
            }
          />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setParams(defaultsOf(algorithm))}
          >
            <RotateCcw aria-hidden="true" />
            {dict.playground.reset}
          </Button>
        </section>

        <CopySettings
          slug={slug}
          seed={seed}
          params={params}
          label={dict.playground.settingsLabel}
          copyLabel={dict.playground.copySettings}
          copiedLabel={dict.playground.copied}
        />
      </div>

      <div className="space-y-3 lg:sticky lg:top-20 lg:self-start">
        <CanvasHost
          ref={canvasRef}
          slug={slug}
          seed={seed}
          params={params}
          label={fill(dict.common.canvasAlt, { title: entry.title, seed })}
          className="aspect-4/5 w-full border border-border"
        />
        <div className="flex items-center justify-between gap-2">
          <p className="lab-label">
            {dict.gallery.plate} {plateNumber(slug)} — {entry.title}
          </p>
          <Button variant="outline" size="sm" onClick={() => canvasRef.current?.exportPng()}>
            <Download aria-hidden="true" />
            {dict.common.exportPng}
          </Button>
        </div>
      </div>
    </div>
  );
}
