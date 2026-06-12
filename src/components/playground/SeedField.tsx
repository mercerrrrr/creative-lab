"use client";

import { Dices } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { randomSeed } from "@/lib/prng";

export function SeedField({
  seed,
  label,
  placeholder,
  regenerateLabel,
  onChange,
}: {
  seed: string;
  label: string;
  placeholder: string;
  regenerateLabel: string;
  onChange: (seed: string) => void;
}) {
  const [draft, setDraft] = useState(seed);
  const [prevSeed, setPrevSeed] = useState(seed);

  // Adjust draft during render when the seed changes from above (dice button,
  // URL adoption) — avoids a cascading sync effect.
  if (prevSeed !== seed) {
    setPrevSeed(seed);
    setDraft(seed);
  }

  const apply = (value: string) => {
    const next = value.trim();
    if (!next) {
      // an emptied field snaps back to the active seed instead of silently
      // disagreeing with the canvas/URL state
      setDraft(seed);
      return;
    }
    if (next !== seed) onChange(next);
  };

  return (
    <form
      className="space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        apply(draft);
      }}
    >
      <label htmlFor="playground-seed" className="lab-label block">
        {label}
      </label>
      <div className="flex gap-2">
        <input
          id="playground-seed"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => apply(draft)}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
          className="h-8 w-full min-w-0 flex-1 rounded-md border border-input bg-background px-2.5 font-mono text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={regenerateLabel}
          onClick={() => onChange(randomSeed())}
        >
          <Dices aria-hidden="true" />
        </Button>
      </div>
    </form>
  );
}
