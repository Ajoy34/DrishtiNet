"use client";

import { useRef, type ReactNode } from "react";
import { Menu } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Mobile menu built on <details>, so it opens even before JavaScript loads.
 * Once hydrated, it closes itself when a link inside is tapped.
 */
export function MobileMenu({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  return (
    <details
      ref={ref}
      className="group relative xl:hidden"
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("a") && ref.current) ref.current.open = false;
      }}
    >
      <summary
        className={cn(
          buttonVariants({ variant: "ghost", size: "icon" }),
          "list-none [&::-webkit-details-marker]:hidden",
        )}
        aria-label={label}
      >
        <Menu className="size-6" aria-hidden="true" />
      </summary>
      <div className="absolute right-0 mt-2 max-h-[calc(100dvh-5rem)] w-[min(18rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border bg-popover p-2 shadow-lg">
        {children}
      </div>
    </details>
  );
}
