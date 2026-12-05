"use client";

import { useEffect, type ComponentProps } from "react";
import type { StatKey } from "@/lib/data/client";

/** Fire-and-forget +1. Analytics must never break the page, so errors are ignored. */
function bump(shopId: string, key: StatKey) {
  void import("@/lib/data/client").then(({ bumpShopStat }) => bumpShopStat(shopId, key)).catch(() => undefined);
}

/** Counts one profile view per shop per browser session. */
export function TrackView({ shopId }: { shopId: string }) {
  useEffect(() => {
    const key = `dn_viewed_${shopId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // storage blocked: still count
    }
    bump(shopId, "views");
  }, [shopId]);
  return null;
}

/** A link that also counts a call or directions tap for the shop owner's analytics. */
export function TrackedAnchor({ shopId, stat, onClick, ...props }: ComponentProps<"a"> & { shopId: string; stat: StatKey }) {
  return (
    <a
      {...props}
      onClick={(e) => {
        bump(shopId, stat);
        onClick?.(e);
      }}
    />
  );
}
