"use client";

import { useSearchParams } from "next/navigation";
import { useAsync } from "@/lib/use-async";

/** The owner's shops, and the one picked with ?shop=<id> (default: the first). */
export function useMyShop(uid: string) {
  const wanted = useSearchParams().get("shop");
  const state = useAsync(async () => {
    const { fetchMyShops } = await import("@/lib/data/dashboard");
    return fetchMyShops(uid);
  }, [uid]);
  const shops = state.data ?? [];
  const shop = shops.find((s) => s.id === wanted) ?? shops[0];
  return { ...state, shops, shop, query: shop && shops.length > 1 ? `?shop=${shop.id}` : "" };
}
