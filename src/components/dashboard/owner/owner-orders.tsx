"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import type { SupplyOrder } from "@/lib/data/store";
import { formatDate, formatNumber, formatTaka } from "@/lib/format";
import { useAsync } from "@/lib/use-async";
import { fill } from "@/lib/utils";
import { LoadState } from "../bits";
import type { OwnerStrings } from "./owner-pages";
import { OrderStatusBadge } from "./owner-store";

export function OwnerOrders({ shopId, uid, locale, t }: { shopId: string; uid: string; locale: Locale; t: OwnerStrings }) {
  const s = t.store;
  const [busy, setBusy] = useState<string | null>(null);
  const state = useAsync(async () => (await import("@/lib/data/store")).fetchMyOrders(uid), [uid]);
  const orders = (state.data ?? []).filter((o) => o.shopId === shopId);

  async function cancel(o: SupplyOrder) {
    if (!confirm(s.confirmCancel)) return;
    setBusy(o.id);
    try {
      await (await import("@/lib/data/store")).cancelMyOrder(o.id);
      state.retry();
    } catch (err) {
      console.error(err);
      alert(t.dash.saveFailed);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-4">
      <LoadState {...state} labels={{ loading: t.dash.loading, error: t.common.error, retry: t.common.retry }} />
      {state.data && orders.length === 0 ? <p className="text-muted-foreground">{s.noOrders}</p> : null}
      <ul className="space-y-4">
        {orders.map((o) => (
          <li key={o.id} className="space-y-3 rounded-xl border bg-card p-5 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-semibold">{fill(s.orderNo, { id: o.id.slice(0, 6).toUpperCase() })}</h2>
              <OrderStatusBadge status={o.status} label={s.statuses[o.status]} />
              <span className="text-sm text-muted-foreground">
                {o.createdAt ? formatDate(o.createdAt, locale, false) : ""}
                {o.updatedAt ? ` · ${fill(s.updated, { date: formatDate(o.updatedAt, locale, false) })}` : ""}
              </span>
            </div>
            <ul className="divide-y rounded-lg border text-sm">
              {o.items.map((i) => (
                <li key={`${i.productId}-${i.sku}`} className="flex justify-between gap-3 px-3 py-2">
                  <span>
                    {i.name} <span className="text-muted-foreground">× {formatNumber(i.qty, locale)}</span>
                  </span>
                  <span>{formatTaka(i.qty * i.unitPrice, null, locale)}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-bold">
                {s.total}: {formatTaka(o.total, null, locale)}
              </p>
              <span className="text-sm text-muted-foreground">{s.payments[o.paymentMethod]}</span>
              {o.status === "requested" ? (
                <Button size="sm" variant="ghost" className="ml-auto" disabled={busy === o.id} onClick={() => cancel(o)}>
                  {s.cancel}
                </Button>
              ) : null}
            </div>
            {o.note ? <p className="text-sm text-muted-foreground">{o.note}</p> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
