"use client";

import { useState, type FormEvent } from "react";
import { Pencil, Phone, Plus, Sparkles, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { Notice } from "@/components/site/notice";
import { martCategories, martOrderStatuses, type MartCategory, type MartItem, type MartOrder, type MartOrderStatus } from "@/lib/data/mart";
import { formatDate, formatNumber, formatTaka } from "@/lib/format";
import { telLink } from "@/lib/links";
import { areaLabel } from "@/lib/locations";
import { formatBdMobile } from "@/lib/phone";
import { useAsync } from "@/lib/use-async";
import { fill } from "@/lib/utils";
import { ExportButton, LoadState } from "../bits";
import { OrderStatusBadge } from "../owner/owner-store";
import { loadLabels, type AdminProps } from "./admin-pages";

type Draft = { nameBn: string; nameEn: string; category: MartCategory; descriptionBn: string; descriptionEn: string; price: string; mrp: string; images: string; active: boolean; rxRequired: boolean; isSample: boolean; order: string };
const blank: Draft = { nameBn: "", nameEn: "", category: "glasses", descriptionBn: "", descriptionEn: "", price: "", mrp: "", images: "", active: true, rxRequired: false, isSample: false, order: "100" };
const toDraft = (i: MartItem): Draft => ({
  nameBn: i.name.bn,
  nameEn: i.name.en,
  category: i.category,
  descriptionBn: i.description.bn,
  descriptionEn: i.description.en,
  price: String(i.price),
  mrp: i.mrp ? String(i.mrp) : "",
  images: i.images.join("\n"),
  active: i.active,
  rxRequired: i.rxRequired,
  isSample: i.isSample,
  order: String(i.order),
});

/** Admin → DrishtiMart items. */
export function AdminMartItems({ locale, t }: AdminProps) {
  const a = t.adminMart;
  const [editing, setEditing] = useState<{ id?: string; d: Draft } | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const state = useAsync(async () => (await import("@/lib/data/mart")).fetchMartItems(true));
  const set = (k: keyof Draft) => (e: { target: { value: string } }) => setEditing((x) => (x ? { ...x, d: { ...x.d, [k]: e.target.value } } : x));
  const toggle = (k: "active" | "rxRequired" | "isSample") => (e: { target: { checked: boolean } }) => setEditing((x) => (x ? { ...x, d: { ...x.d, [k]: e.target.checked } } : x));

  async function onSave(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const d = editing.d;
    const price = Number(d.price);
    if (!d.nameEn.trim() || !d.nameBn.trim() || !Number.isFinite(price) || price < 0) return alert(t.dash.required);
    try {
      await (await import("@/lib/data/mart")).saveMartItem(
        {
          nameBn: d.nameBn.trim(),
          nameEn: d.nameEn.trim(),
          category: d.category,
          descriptionBn: d.descriptionBn.trim(),
          descriptionEn: d.descriptionEn.trim(),
          price,
          mrp: d.mrp.trim() ? Number(d.mrp) || null : null,
          images: d.images.split(/\s+/).filter((u) => /^https:\/\//.test(u)),
          active: d.active,
          rxRequired: d.rxRequired,
          isSample: d.isSample,
          order: Number(d.order) || 0,
        },
        editing.id,
      );
      setEditing(null);
      state.retry();
    } catch (err) {
      console.error(err);
      alert(t.dash.saveFailed);
    }
  }

  async function loadSample() {
    try {
      const n = await (await import("@/lib/data/mart")).loadSampleCatalogue();
      setMessage(fill(a.loaded, { n: formatNumber(n, locale) }));
      state.retry();
    } catch (err) {
      console.error(err);
      alert(t.dash.saveFailed);
    }
  }

  async function onDelete(i: MartItem) {
    if (!confirm(t.dash.confirmDelete)) return;
    try {
      await (await import("@/lib/data/mart")).deleteMartItem(i.id);
      state.retry();
    } catch (err) {
      console.error(err);
      alert(t.dash.saveFailed);
    }
  }

  const input = (k: keyof Draft, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <div className="space-y-2">
      <Label htmlFor={`mi-${k}`}>{label}</Label>
      <Input id={`mi-${k}`} value={editing?.d[k] as string} onChange={set(k)} {...props} />
    </div>
  );

  return (
    <div className="space-y-6">
      {message ? <Notice variant="info">{message}</Notice> : null}
      {editing ? (
        <form onSubmit={onSave} noValidate className="space-y-5 rounded-2xl border bg-card p-6 shadow-sm">
          <div className="grid gap-4 sm:grid-cols-2">
            {input("nameBn", t.adminStore.nameBn, { lang: "bn" })}
            {input("nameEn", t.adminStore.nameEn, { lang: "en" })}
            <div className="space-y-2">
              <Label htmlFor="mi-category">{t.adminStore.category}</Label>
              <NativeSelect id="mi-category" value={editing.d.category} onChange={set("category")}>
                {martCategories.map((c) => (
                  <option key={c} value={c}>
                    {t.mart.categories[c]}
                  </option>
                ))}
              </NativeSelect>
            </div>
            {input("order", a.order, { inputMode: "numeric" })}
            {input("price", a.price, { inputMode: "decimal" })}
            {input("mrp", a.mrp, { inputMode: "decimal" })}
            <div className="space-y-2">
              <Label htmlFor="mi-dbn">{t.adminStore.descriptionBn}</Label>
              <Textarea id="mi-dbn" className="min-h-20" value={editing.d.descriptionBn} onChange={set("descriptionBn")} lang="bn" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="mi-den">{t.adminStore.descriptionEn}</Label>
              <Textarea id="mi-den" className="min-h-20" value={editing.d.descriptionEn} onChange={set("descriptionEn")} lang="en" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="mi-images">{t.adminStore.images}</Label>
            <Textarea id="mi-images" className="min-h-16 font-mono text-xs" value={editing.d.images} onChange={set("images")} />
          </div>
          <div className="flex flex-wrap gap-4">
            {(["active", "rxRequired", "isSample"] as const).map((k) => (
              <label key={k} className="flex items-center gap-2">
                <input type="checkbox" className="size-5 accent-[var(--primary)]" checked={editing.d[k]} onChange={toggle(k)} />
                {k === "active" ? t.adminStore.active : k === "rxRequired" ? a.rxRequired : a.isSample}
              </label>
            ))}
          </div>
          <div className="flex gap-2">
            <Button type="submit">{t.dash.save}</Button>
            <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
              {t.dash.cancel}
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => setEditing({ d: blank })}>
            <Plus aria-hidden="true" />
            {t.adminStore.addProduct}
          </Button>
          <Button variant="outline" onClick={loadSample} title={a.loadSampleNote}>
            <Sparkles aria-hidden="true" />
            {a.loadSample}
          </Button>
          <p className="w-full text-xs text-muted-foreground">{a.loadSampleNote}</p>
        </div>
      )}
      <LoadState {...state} labels={loadLabels(t)} />
      {state.data && state.data.length === 0 ? <p className="text-muted-foreground">{t.dash.empty}</p> : null}
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-muted text-left">
            <tr>
              <th className="p-3">{t.adminStore.nameEn}</th>
              <th className="p-3">{t.adminStore.category}</th>
              <th className="p-3">{a.price}</th>
              <th className="p-3">{t.dash.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {(state.data ?? []).map((i) => (
              <tr key={i.id}>
                <td className="p-3">
                  <p className="font-medium">{i.name[locale]}</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {i.isSample ? <Badge variant="demo">{t.mart.sample}</Badge> : null}
                    {i.rxRequired ? <Badge variant="warning">{t.mart.rx}</Badge> : null}
                    {!i.active ? <Badge variant="outline">{t.adminStore.hidden}</Badge> : null}
                  </div>
                </td>
                <td className="p-3">{t.mart.categories[i.category]}</td>
                <td className="p-3">{formatTaka(i.price, null, locale)}</td>
                <td className="p-3">
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => setEditing({ id: i.id, d: toDraft(i) })}>
                      <Pencil aria-hidden="true" />
                      {t.dash.edit}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => onDelete(i)}>
                      <Trash2 aria-hidden="true" />
                      {t.dash.delete}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const next: Record<MartOrderStatus, MartOrderStatus[]> = {
  requested: ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

/** Admin → DrishtiMart orders. */
export function AdminMartOrders({ locale, t, adminUid }: AdminProps) {
  const s = t.store;
  const [filter, setFilter] = useState<MartOrderStatus | "all">("requested");
  const [busy, setBusy] = useState<string | null>(null);
  const state = useAsync(async () => {
    const m = await import("@/lib/data/mart");
    const [orders, items] = await Promise.all([m.fetchMartOrders(), m.fetchMartItems(true)]);
    return { orders, items };
  });

  async function move(o: MartOrder, status: MartOrderStatus) {
    if (!confirm(fill(t.adminStore.confirmStatus, { status: s.statuses[status] }))) return;
    setBusy(o.id);
    try {
      await (await import("@/lib/data/mart")).setMartOrderStatus(o.id, status, adminUid);
      state.retry();
    } catch (err) {
      console.error(err);
      alert(t.dash.saveFailed);
    } finally {
      setBusy(null);
    }
  }

  const orders = (state.data?.orders ?? []).filter((o) => filter === "all" || o.status === filter);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {(["all", ...martOrderStatuses] as const).map((f) => (
          <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f === "all" ? t.admin.shops.all : s.statuses[f]}
            {f !== "all" && state.data ? ` (${formatNumber(state.data.orders.filter((o) => o.status === f).length, locale)})` : ""}
          </Button>
        ))}
        <div className="ml-auto">
          <ExportButton
            rows={state.data?.orders ?? []}
            filename="drishtimart-orders"
            label={t.dash.exportCsv}
            columns={[
              { header: "orderId", value: (r) => r.id },
              { header: "name", value: (r) => r.name },
              { header: "phone", value: (r) => r.phone },
              { header: "district", value: (r) => r.district },
              { header: "address", value: (r) => r.address },
              { header: "items", value: (r) => r.items.map((i) => `${i.qty}x ${i.name} @${i.price}`).join("; ") },
              { header: "total", value: (r) => r.total },
              { header: "status", value: (r) => r.status },
              { header: "prescription", value: (r) => r.prescriptionNote },
              { header: "note", value: (r) => r.note },
              { header: "createdAt", value: (r) => (r.createdAt ? new Date(r.createdAt).toISOString() : "") },
            ]}
          />
        </div>
      </div>
      <LoadState {...state} labels={loadLabels(t)} />
      {state.data && orders.length === 0 ? <p className="text-muted-foreground">{t.dash.empty}</p> : null}
      <ul className="space-y-4">
        {orders.map((o) => (
          <li key={o.id} className="space-y-3 rounded-xl border bg-card p-5 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-semibold">{o.name}</h2>
              <OrderStatusBadge status={o.status} label={s.statuses[o.status]} />
              <span className="text-sm text-muted-foreground">
                {fill(s.orderNo, { id: o.id.slice(0, 6).toUpperCase() })}
                {o.createdAt ? ` · ${formatDate(o.createdAt, locale, false)}` : ""}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              {areaLabel(o.district, "", locale)} · {o.address}
            </p>
            <ul className="divide-y rounded-lg border text-sm">
              {o.items.map((i) => {
                const current = state.data?.items.find((x) => x.id === i.itemId);
                const diff = current && current.price !== i.price;
                return (
                  <li key={`${i.itemId}-${i.name}`} className="flex flex-wrap justify-between gap-x-3 px-3 py-2">
                    <span>
                      {i.name} <span className="text-muted-foreground">× {formatNumber(i.qty, locale)}</span>
                    </span>
                    <span className="font-medium">{formatTaka(i.qty * i.price, null, locale)}</span>
                    {diff ? <span className="w-full text-xs text-destructive">{fill(t.adminStore.priceMismatch, { price: formatNumber(current!.price, locale) })}</span> : null}
                  </li>
                );
              })}
            </ul>
            <p className="font-bold">
              {s.total}: {formatTaka(o.total, null, locale)}
            </p>
            {o.prescriptionNote ? (
              <p className="rounded-lg bg-cta/10 p-2 text-sm">
                <span className="font-semibold">{t.adminMart.prescription}: </span>
                {o.prescriptionNote}
              </p>
            ) : null}
            {o.note ? <p className="text-sm text-muted-foreground">{o.note}</p> : null}
            <div className="flex flex-wrap gap-2">
              {next[o.status].map((st) => (
                <Button key={st} size="sm" variant={st === "cancelled" ? "ghost" : "default"} disabled={busy === o.id} onClick={() => move(o, st)}>
                  {t.adminStore.next[st as keyof typeof t.adminStore.next]}
                </Button>
              ))}
              <a href={telLink(o.phone)} className={buttonVariants({ size: "sm", variant: "outline" })}>
                <Phone aria-hidden="true" />
                {formatBdMobile(o.phone)}
              </a>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
