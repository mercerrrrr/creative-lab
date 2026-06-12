"use client";

import { useState } from "react";
import type { ParamSpec, ParamValues } from "@/art/types";
import { Slider } from "@/components/ui/slider";

/**
 * Sliders generated straight from an algorithm's ParamSpec schema.
 * Values display live while dragging; the expensive re-print happens on
 * commit (release / keyboard step).
 */
export function ParamControls({
  specs,
  values,
  labels,
  onCommit,
}: {
  specs: readonly ParamSpec[];
  values: ParamValues;
  labels: Record<ParamSpec["labelKey"], string>;
  onCommit: (key: string, value: number) => void;
}) {
  const [live, setLive] = useState<ParamValues>(values);
  const [prevValues, setPrevValues] = useState(values);

  // Adjust state during render when the committed values change from above
  // (algorithm switch, reset) — the sanctioned alternative to a sync effect.
  if (prevValues !== values) {
    setPrevValues(values);
    setLive(values);
  }

  return (
    <div className="space-y-5">
      {specs.map((spec) => {
        const id = `param-${spec.key}`;
        const value = live[spec.key] ?? spec.default;
        return (
          <div key={spec.key} className="space-y-2">
            {/* The slider carries its own aria-label and announces its value;
                the visible label/value pair is presentation only (label
                cannot reference Base UI's non-input root element). */}
            <div className="flex items-baseline justify-between" aria-hidden="true">
              <span className="text-sm">{labels[spec.labelKey]}</span>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {value}
              </span>
            </div>
            <Slider
              id={id}
              aria-label={labels[spec.labelKey]}
              min={spec.min}
              max={spec.max}
              step={spec.step}
              value={[value]}
              onValueChange={(next) => {
                const v = Array.isArray(next) ? next[0] : next;
                setLive((prev) => ({ ...prev, [spec.key]: v }));
              }}
              onValueCommitted={(next) => {
                const v = Array.isArray(next) ? next[0] : next;
                onCommit(spec.key, v);
              }}
            />
          </div>
        );
      })}
    </div>
  );
}
