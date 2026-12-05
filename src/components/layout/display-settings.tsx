"use client";

import { useEffect, useState } from "react";
import { Contrast, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/i18n/dictionaries";

const SIZES = ["md", "lg", "xl"] as const;
type Size = (typeof SIZES)[number];

function readSize(): Size {
  const value = document.documentElement.dataset.textSize;
  return (SIZES as readonly string[]).includes(value ?? "") ? (value as Size) : "md";
}

function applySize(size: Size) {
  const root = document.documentElement;
  if (size === "md") {
    delete root.dataset.textSize;
    localStorage.removeItem("textSize");
  } else {
    root.dataset.textSize = size;
    localStorage.setItem("textSize", size);
  }
}

function applyContrast(high: boolean) {
  const root = document.documentElement;
  if (high) {
    root.dataset.contrast = "high";
    localStorage.setItem("contrast", "high");
  } else {
    delete root.dataset.contrast;
    localStorage.removeItem("contrast");
  }
}

/** Text-size and high-contrast controls. This is an eye-care site, so they sit in the header. */
export function DisplaySettings({ labels }: { labels: Dictionary["a11y"] }) {
  const [size, setSize] = useState<Size>("md");
  const [highContrast, setHighContrast] = useState(false);

  // Sync with what the inline <head> script already applied.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of DOM state set before hydration
    setSize(readSize());
    setHighContrast(document.documentElement.dataset.contrast === "high");
  }, []);

  function step(delta: 1 | -1) {
    const next = SIZES[Math.min(SIZES.length - 1, Math.max(0, SIZES.indexOf(size) + delta))];
    setSize(next);
    applySize(next);
  }

  return (
    <div role="group" aria-label={labels.displaySettings} className="flex items-center">
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => step(-1)}
        disabled={size === "md"}
        aria-label={labels.smaller}
        title={labels.smaller}
      >
        <Type className="size-3.5" aria-hidden="true" />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => step(1)}
        disabled={size === "xl"}
        aria-label={labels.larger}
        title={labels.larger}
      >
        <Type className="size-5" aria-hidden="true" />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => {
          setHighContrast(!highContrast);
          applyContrast(!highContrast);
        }}
        aria-pressed={highContrast}
        aria-label={labels.highContrast}
        title={labels.highContrast}
      >
        <Contrast aria-hidden="true" />
      </Button>
    </div>
  );
}
