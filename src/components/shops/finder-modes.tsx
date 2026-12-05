"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Navigation, BadgeCheck } from "lucide-react";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";
import { NearbyFinder, type NearbyStrings } from "./nearby-finder";
import { ShopFinder } from "./shop-finder";
import type { ShopCardStrings } from "./shop-card";

/** Two views on one page: all eye care near you (OpenStreetMap + partners), or partner shops with filters. */
export function FinderModes({ locale, t, builtSlugs }: { locale: Locale; t: NearbyStrings & ShopCardStrings; builtSlugs: string[] }) {
  const params = useSearchParams();
  const [mode, setMode] = useState<"near" | "partners">(params.get("mode") === "near" ? "near" : "partners");

  function choose(next: "near" | "partners") {
    setMode(next);
    const url = new URL(window.location.href);
    if (next === "near") url.search = "?mode=near";
    else url.searchParams.delete("mode");
    window.history.replaceState(null, "", url);
  }

  const tab = (value: "near" | "partners", label: string, Icon: typeof Navigation) => (
    <button
      type="button"
      role="tab"
      aria-selected={mode === value}
      onClick={() => choose(value)}
      className={cn(
        "flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl px-4 font-semibold transition sm:flex-none",
        mode === value ? "bg-primary text-primary-foreground shadow" : "text-foreground/80 hover:bg-muted",
      )}
    >
      <Icon aria-hidden="true" className="size-5" />
      {label}
    </button>
  );

  return (
    <div className="space-y-6">
      <div role="tablist" className="flex gap-1 rounded-2xl border bg-card p-1 shadow-sm sm:inline-flex">
        {tab("near", t.nearby.tabNear, Navigation)}
        {tab("partners", t.nearby.tabPartners, BadgeCheck)}
      </div>
      {mode === "near" ? (
        <NearbyFinder locale={locale} t={{ nearby: t.nearby, common: t.common, finder: t.finder }} builtSlugs={builtSlugs} />
      ) : (
        <ShopFinder locale={locale} t={{ common: t.common, finder: t.finder }} builtSlugs={builtSlugs} />
      )}
    </div>
  );
}
