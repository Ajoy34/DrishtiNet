"use client";

import { useState } from "react";
import { AlertTriangle, MessageCircle, Phone } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Notice } from "@/components/site/notice";
import { orderStatuses, type OrderStatus, type SupplyOrder } from "@/lib/data/store";
import { formatDate, formatNumber, formatTaka } from "@/lib/format";
import { telLink, whatsappLink } from "@/lib/links";
import { useAsync } from "@/lib/use-async";
import { fill } from "@/lib/utils";
import { ExportButton, LoadState } from "../bits";
import { OrderStatusBadge } from "../owner/owner-store";
import { loadLabels, type AdminProps } from "./admin-pages";

/** Next steps allowed from each status. */
const nextSteps: Record<OrderStatus, OrderStatus[]> = {
  requested: ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

export function AdminOrders({ locale, t, adminUid }: AdminProps) {
  const a = t.adminStore;
  const s = t.store;
  const [filter, setFilter] = useState<OrderStatus | "all">("requested");
  const [busy, setBusy] = useState<string | null>(null);
  const state = useAsync(async () => {
    const [store, dash] = await Promise.all([import("@/lib/data/store"), import("@/lib/data/dashboard")]);
    const [orders, products, shops] = await Promise.all([store.fetchAllOrders(), store.fetchProducts(true), dash.fetchAllShops()]);
    return { orders, products, shops };
  });

  async function move(order: SupplyOrder, next: OrderStatus) {
    if (!confirm(fill(a.confirmStatus, { status: s.statuses[next] }))) return;
    setBusy(order.id);
    try {
      await (await import("@/lib/data/store")).setOrderStatus(order, next, adminUid);
      state.retry();
    } catch (err) {
      console.error(err);
      alert(t.dash.saveFailed);
    } finally {
      setBusy(null);
    }
  }

  const orders = (state.data?.orders ?? []).filter((o) => filter === "all" || o.status === filter);
  const shop = (id: string) => state.data?.shops.find((x) => x.id === id);
  const product = (id: string) => state.data?.products.find((x) => x.id === id);

  return (
    <div className="space-y-6">
      <Notice variant="info">
        <p>{a.stockNote}</p>
        <p>{a.notifyNote}</p>
      </Notice>
      <div className="flex flex-wrap items-center gap-2">
        {(["all", ...orderStatuses] as const).map((f) => (
          <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f === "all" ? t.admin.shops.all : s.statuses[f]}
            {f !== "all" && state.data ? ` (${formatNumber(state.data.orders.filter((o) => o.status === f).length, locale)})` : ""}
          </Button>
        ))}
        <div className="ml-auto">
          <ExportButton
            rows={state.data?.orders ?? []}
            filename="supply-orders"
            label={t.dash.exportCsv}
            columns={[
              { header: "orderId", value: (r) => r.id },
              { header: "shop", value: (r) => shop(r.shopId)?.name.en ?? r.shopId },
              { header: "status", value: (r) => r.status },
              { header: "items", value: (r) => r.items.map((i) => `${i.qty}x ${i.sku || i.name} @${i.unitPrice}`).join("; ") },
              { header: "total", value: (r) => r.total },
              { header: "payment", value: (r) => r.paymentMethod },
              { header: "note", value: (r) => r.note },
              { header: "createdAt", value: (r) => (r.createdAt ? new Date(r.createdAt).toISOString() : "") },
            ]}
          />
        </div>
      </div>
      <LoadState {...state} labels={loadLabels(t)} />
      {state.data && orders.length === 0 ? <p className="text-muted-foreground">{t.dash.empty}</p> : null}
      <ul className="space-y-4">
        {orders.map((o) => {
          const sh = shop(o.shopId);
          const message = fill(a.notifyMessage, { id: o.id.slice(0, 6).toUpperCase(), status: s.statuses[o.status], total: formatNumber(o.total, locale) });
          return (
            <li key={o.id} className="space-y-3 rounded-xl border bg-card p-5 shadow-sm">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-semibold">{sh?.name[locale] ?? o.shopId}</h2>
                <OrderStatusBadge status={o.status} label={s.statuses[o.status]} />
                <span className="text-sm text-muted-foreground">
                  {fill(s.orderNo, { id: o.id.slice(0, 6).toUpperCase() })}
                  {o.createdAt ? ` · ${formatDate(o.createdAt, locale, false)}` : ""}
                </span>
              </div>
              <ul className="divide-y rounded-lg border text-sm">
                {o.items.map((i) => {
                  const p = product(i.productId);
                  const priceDiff = p && p.wholesalePrice !== i.unitPrice;
                  const short = o.status === "requested" && p && p.stock < i.qty;
                  return (
                    <li key={`${i.productId}-${i.sku}`} className="flex flex-wrap justify-between gap-x-3 gap-y-1 px-3 py-2">
                      <span>
                        {i.name} <span className="text-muted-foreground">({i.sku || "—"}) × {formatNumber(i.qty, locale)} @ {formatTaka(i.unitPrice, null, locale)}</span>
                      </span>
                      <span className="font-medium">{formatTaka(i.qty * i.unitPrice, null, locale)}</span>
                      {priceDiff || short ? (
                        <span className="flex w-full items-center gap-1 text-xs text-destructive">
                          <AlertTriangle aria-hidden="true" className="size-3.5" />
                          {priceDiff ? fill(a.priceMismatch, { price: formatNumber(p!.wholesalePrice, locale) }) : ""}
                          {priceDiff && short ? " · " : ""}
                          {short ? fill(a.lowStock, { n: formatNumber(p!.stock, locale) }) : ""}
                        </span>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
              <p className="flex flex-wrap gap-x-4 text-sm">
                <span className="font-bold">
                  {s.total}: {formatTaka(o.total, null, locale)}
                </span>
                <span className="text-muted-foreground">{s.payments[o.paymentMethod]}</span>
              </p>
              {o.note ? <p className="text-sm text-muted-foreground">{o.note}</p> : null}
              <div className="flex flex-wrap gap-2">
                {nextSteps[o.status].map((next) => (
                  <Button key={next} size="sm" variant={next === "cancelled" ? "ghost" : "default"} disabled={busy === o.id} onClick={() => move(o, next)}>
                    {a.next[next as keyof typeof a.next]}
                  </Button>
                ))}
                {sh?.phone ? (
                  <a href={telLink(sh.phone)} className={buttonVariants({ size: "sm", variant: "outline" })}>
                    <Phone aria-hidden="true" />
                    {t.common.call}
                  </a>
                ) : null}
                {sh?.whatsapp ? (
                  <a href={`${whatsappLink(sh.whatsapp)}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className={buttonVariants({ size: "sm", variant: "outline" })}>
                    <MessageCircle aria-hidden="true" />
                    {a.notify}
                  </a>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
