"use client";

import { HandHeart } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { useAsync } from "@/lib/use-async";

/** Funding tiers from Firestore (admin-editable); the default list until any exist. */
export function FundingUses({ locale, s }: { locale: Locale; s: Dictionary["support"] }) {
  const { data } = useAsync(async () => {
    const { fetchFundingTiers } = await import("@/lib/data/client");
    return fetchFundingTiers();
  });
  const items = data?.length
    ? data.map((tier) => ({ id: tier.id, title: tier.title[locale], body: tier.description[locale] }))
    : Object.entries(s.uses).map(([id, u]) => ({ id, title: u.title, body: u.body }));
  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {items.map((u) => (
        <li key={u.id} className="space-y-2 rounded-xl border bg-card p-5 shadow-sm">
          <HandHeart aria-hidden="true" className="size-6 text-primary" />
          <h3 className="text-lg font-semibold">{u.title}</h3>
          <p className="text-muted-foreground">{u.body}</p>
        </li>
      ))}
    </ul>
  );
}
