"use client";

import { Dices, Download, Link as LinkIcon, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { AlgorithmSlug } from "@/art/types";
import { CanvasHost, type CanvasHostHandle } from "@/components/art/CanvasHost";
import { Button } from "@/components/ui/button";
import { fill } from "@/lib/format";
import { randomSeed } from "@/lib/prng";

export interface PlateViewerLabels {
  title: string;
  canvasAlt: string;
  seedLabel: string;
  seedPlaceholder: string;
  seedHint: string;
  regenerate: string;
  exportPng: string;
  share: string;
  shareCopied: string;
  openInPlayground: string;
}

export function PlateViewer({
  slug,
  defaultSeed,
  playgroundHref,
  labels,
}: {
  slug: AlgorithmSlug;
  defaultSeed: string;
  playgroundHref: string;
  labels: PlateViewerLabels;
}) {
  const [seed, setSeed] = useState(defaultSeed);
  const [draft, setDraft] = useState(defaultSeed);
  const canvasRef = useRef<CanvasHostHandle>(null);

  // Adopt ?seed=… from the address bar once on mount. The URL is an external
  // system that only becomes readable after hydration, so this one-shot sync
  // effect is intentional.
  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("seed");
    if (fromUrl) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSeed(fromUrl);
      setDraft(fromUrl);
    }
  }, []);

  const apply = (next: string) => {
    const value = next.trim() || defaultSeed;
    setSeed(value);
    setDraft(value);
    const url = new URL(window.location.href);
    url.searchParams.set("seed", value);
    window.history.replaceState(null, "", url);
  };

  const share = async () => {
    const href = window.location.href;
    try {
      await navigator.clipboard.writeText(href);
      toast(labels.shareCopied);
    } catch {
      // insecure context or denied permission — surface the URL itself
      toast(href);
    }
  };

  // Carry the exact current state into the playground, not the default seed.
  const tuneHref = `${playgroundHref}&seed=${encodeURIComponent(seed)}`;

  return (
    <div className="space-y-4">
      <CanvasHost
        ref={canvasRef}
        slug={slug}
        seed={seed}
        label={fill(labels.canvasAlt, { title: labels.title, seed })}
        className="aspect-4/5 w-full border border-border"
      />

      <form
        className="space-y-2"
        onSubmit={(e) => {
          e.preventDefault();
          apply(draft);
        }}
      >
        <label htmlFor="plate-seed" className="lab-label block">
          {labels.seedLabel}
        </label>
        <div className="flex gap-2">
          <input
            id="plate-seed"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={() => apply(draft)}
            placeholder={labels.seedPlaceholder}
            autoComplete="off"
            spellCheck={false}
            className="h-8 w-full min-w-0 flex-1 rounded-md border border-input bg-background px-2.5 font-mono text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          <Button type="button" variant="outline" onClick={() => apply(randomSeed())}>
            <Dices aria-hidden="true" />
            {labels.regenerate}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">{labels.seedHint}</p>
      </form>

      <div className="flex flex-wrap gap-2">
        <Button onClick={() => canvasRef.current?.exportPng()}>
          <Download aria-hidden="true" />
          {labels.exportPng}
        </Button>
        <Button variant="outline" onClick={share}>
          <LinkIcon aria-hidden="true" />
          {labels.share}
        </Button>
        <Button variant="ghost" render={<Link href={tuneHref} />}>
          <SlidersHorizontal aria-hidden="true" />
          {labels.openInPlayground}
        </Button>
      </div>
    </div>
  );
}
