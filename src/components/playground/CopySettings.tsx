"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";
import type { ParamValues } from "@/art/types";
import { Button } from "@/components/ui/button";

export function CopySettings({
  slug,
  seed,
  params,
  label,
  copyLabel,
  copiedLabel,
}: {
  slug: string;
  seed: string;
  params: ParamValues;
  label: string;
  copyLabel: string;
  copiedLabel: string;
}) {
  const settings = JSON.stringify({ algorithm: slug, seed, params }, null, 2);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(settings);
      toast(copiedLabel);
    } catch {
      // insecure context or denied permission — the JSON is selectable in
      // the <pre> right above, so fail without crashing the click handler
    }
  };

  return (
    <div className="space-y-2">
      <p className="lab-label">{label}</p>
      <pre
        aria-label={label}
        className="max-h-44 overflow-auto rounded-md border border-border bg-canvas p-3 font-mono text-xs leading-relaxed"
      >
        {settings}
      </pre>
      <Button variant="outline" size="sm" onClick={copy}>
        <Copy aria-hidden="true" />
        {copyLabel}
      </Button>
    </div>
  );
}
