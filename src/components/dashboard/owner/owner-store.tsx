"use client";

import { useMemo, useState } from "react";
import { Minus, Package, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Notice } from "@/components/site/notice";
import type { Locale } from "@/i18n/config";
import { productCategories, type PaymentMethod, type Product, type ProductCategory } from "@/lib/data/store";
import { formatNumber, formatTaka } from "@/lib/format";
import { useAsync } from "@/lib/use-async";
import { fill } from "@/lib/utils";
import { LoadState } from "../bits";
import type { OwnerStrings } from "./owner-pages";

type Cart = Record<string, number>;
const cartKey = (shopId: string) => `dn_cart_${shopId}`;

/** Catalogue + cart for one shop. The cart survives reloads (localStorage) until the order is placed. */
export function OwnerStore({ shopId, uid, locale, t }: { shopId: string; uid: string; locale: Locale; t: OwnerStrings }) {
  const s = t.store;
  const [category, setCategory] = useState<ProductCategory | "all">("all");
  // Rendered only in the browser after sign-in, so localStorage is available here.
  // The parent passes key={shopId}, so switching shops starts from that shop's cart.
  const [cart, setCart] = useState<Cart>(() => {
    try {
      return JSON.parse(localStorage.getItem(cartKey(shopId)) ?? "{}") as Cart;
    } catch {
      return {};
    }
  });
  const [payment, setPayment] = useState<PaymentMethod>("cod");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState<"idle" | "placing" | "placed" | "error">("idle");
  const state = useAsync(async () => (await import("@/lib/data/store")).fetchProducts(), []);

  function update(next: Cart) {
    setCart(next);
    setStatus("idle");
    try {
      localStorage.setItem(cartKey(shopId), JSON.stringify(next));
    } catch {
      // storage blocked: the cart just lasts for this page
    }
  }
  const setQty = (p: Product, qty: number) => {
    const next = { ...cart };
    const q = Math.max(0, Math.min(Math.floor(qty) || 0, 9999));
    if (q === 0) delete next[p.id];
    else next[p.id] = q;
    update(next);
  };

  const products = useMemo(() => state.data ?? [], [state.data]);
  const shown = products.filter((p) => category === "all" || p.category === category);
  const lines = useMemo(
    () => Object.entries(cart).flatMap(([id, qty]) => {
      const p = products.find((x) => x.id === id);
      return p ? [{ p, qty }] : [];
    }),
    [cart, products],
  );
  const total = lines.reduce((sum, l) => sum + l.qty * l.p.wholesalePrice, 0);

  async function place() {
    setStatus("placing");
    try {
      const { placeOrder } = await import("@/lib/data/store");
      await placeOrder({ shopId, ownerUid: uid, cart, paymentMethod: payment, note });
      update({});
      setNote("");
      setStatus("placed");
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  }

  return (
    <div className="space-y-6">
      <p className="text-muted-foreground">{s.intro}</p>
      <LoadState {...state} labels={{ loading: t.dash.loading, error: t.common.error, retry: t.common.retry }} />
      {state.data && products.length === 0 ? <Notice variant="info">{s.noProducts}</Notice> : null}
      {products.length ? (
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2" role="group" aria-label={t.store.categories.all}>
              {(["all", ...productCategories] as const).map((c) => (
                <Button key={c} size="sm" variant={category === c ? "default" : "outline"} aria-pressed={category === c} onClick={() => setCategory(c)}>
                  {s.categories[c]}
                </Button>
              ))}
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {shown.map((p) => {
                const qty = cart[p.id] ?? 0;
                return (
                  <li key={p.id} className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
                    {p.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element -- remote image URLs on static hosting
                      <img src={p.images[0]} alt={p.name[locale]} loading="lazy" className="aspect-[4/3] w-full rounded-lg border object-cover" />
                    ) : (
                      <div className="flex aspect-[4/3] items-center justify-center rounded-lg border border-dashed bg-muted">
                        <Package aria-hidden="true" className="size-8 text-muted-foreground" />
                      </div>
                    )}
                    <div className="space-y-1">
                      <h3 className="leading-snug font-semibold">{p.name[locale]}</h3>
                      <p className="text-xs text-muted-foreground">
                        {s.sku}: {p.sku || "—"} · {s.categories[p.category]}
                      </p>
                      {p.description[locale] ? <p className="text-sm text-muted-foreground">{p.description[locale]}</p> : null}
                    </div>
                    <div className="mt-auto flex items-end justify-between gap-2">
                      <div>
                        <p className="text-lg font-bold text-primary">{formatTaka(p.wholesalePrice, null, locale)}</p>
                        <p className={`text-xs ${p.stock > 0 ? "text-muted-foreground" : "text-destructive"}`}>
                          {p.stock > 0 ? fill(s.inStock, { n: formatNumber(p.stock, locale) }) : s.outOfStock}
                        </p>
                      </div>
                      {qty === 0 ? (
                        <Button size="sm" disabled={p.stock <= 0} onClick={() => setQty(p, 1)}>
                          <Plus aria-hidden="true" />
                          {s.add}
                        </Button>
                      ) : (
                        <div className="flex items-center gap-1" role="group" aria-label={`${s.qty}: ${p.name[locale]}`}>
                          <Button size="icon-sm" variant="outline" aria-label="−" onClick={() => setQty(p, qty - 1)}>
                            <Minus aria-hidden="true" />
                          </Button>
                          <input
                            type="number"
                            min={0}
                            max={9999}
                            aria-label={s.qty}
                            className="h-9 w-14 rounded-md border text-center"
                            value={qty}
                            onChange={(e) => setQty(p, Number(e.target.value))}
                          />
                          <Button size="icon-sm" variant="outline" aria-label="+" onClick={() => setQty(p, qty + 1)}>
                            <Plus aria-hidden="true" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <aside className="h-fit space-y-4 rounded-2xl border bg-card p-5 shadow-sm lg:sticky lg:top-20" aria-labelledby="cart-title">
            <h2 id="cart-title" className="text-lg font-bold text-primary">{s.cart}</h2>
            {status === "placed" ? <Notice variant="info">{s.placed}</Notice> : null}
            {lines.length === 0 ? (
              <p className="text-sm text-muted-foreground">{s.cartEmpty}</p>
            ) : (
              <>
                <ul className="divide-y text-sm">
                  {lines.map(({ p, qty }) => (
                    <li key={p.id} className="flex items-center gap-2 py-2">
                      <span className="flex-1">
                        {p.name[locale]} <span className="text-muted-foreground">× {formatNumber(qty, locale)}</span>
                      </span>
                      <span className="font-medium">{formatTaka(qty * p.wholesalePrice, null, locale)}</span>
                      <Button size="icon-sm" variant="ghost" aria-label={`${s.remove}: ${p.name[locale]}`} onClick={() => setQty(p, 0)}>
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </li>
                  ))}
                </ul>
                <p className="flex justify-between border-t pt-3 text-lg font-bold">
                  <span>{s.total}</span>
                  <span>{formatTaka(total, null, locale)}</span>
                </p>
                <fieldset className="space-y-2">
                  <legend className="text-sm font-medium">{s.payment}</legend>
                  {(["cod", "bank_transfer"] as const).map((m) => (
                    <label key={m} className="flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm has-checked:border-primary has-checked:bg-secondary">
                      <input type="radio" name="payment" className="accent-[var(--primary)]" checked={payment === m} onChange={() => setPayment(m)} />
                      {s.payments[m]}
                    </label>
                  ))}
                </fieldset>
                <div className="space-y-2">
                  <Label htmlFor="order-note">{s.note}</Label>
                  <Textarea id="order-note" className="min-h-16" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
                </div>
                {status === "error" ? <p role="alert" className="text-sm text-destructive">{s.failed}</p> : null}
                <Button className="w-full" disabled={status === "placing"} onClick={place}>
                  {status === "placing" ? s.placing : s.place}
                </Button>
                <p className="text-xs text-muted-foreground">{s.priceNote}</p>
              </>
            )}
          </aside>
        </div>
      ) : null}
    </div>
  );
}

/** Order status chip shared by the owner and admin pages. */
export function OrderStatusBadge({ status, label }: { status: string; label: string }) {
  const variant = status === "requested" ? "warning" : status === "cancelled" ? "outline" : "verified";
  return <Badge variant={variant}>{label}</Badge>;
}
