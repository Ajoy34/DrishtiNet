"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

/**
 * Header dropdown built on <details>, so it opens before JavaScript loads.
 * Once hydrated it closes on a link tap, an outside click or Escape.
 */
export function NavDropdown({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = (e: Event) => {
      const el = ref.current;
      if (!el?.open) return;
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !el.contains(e.target as Node)) el.open = false;
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, []);
  return (
    <details
      ref={ref}
      className="group relative"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a") && ref.current) ref.current.open = false;
      }}
    >
      <summary className="flex cursor-pointer list-none items-center gap-1 rounded-md px-2 py-2 text-[0.95rem] whitespace-nowrap text-foreground/80 hover:bg-accent hover:text-foreground group-open:bg-accent [&::-webkit-details-marker]:hidden">
        {label}
        <ChevronDown aria-hidden="true" className="size-4 transition-transform group-open:rotate-180" />
      </summary>
      <div className="absolute left-0 z-50 mt-2 w-72 rounded-xl border bg-popover p-2 shadow-lg">{children}</div>
    </details>
  );
}
