"use client";

import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { productCategories, type Product, type ProductCategory } from "@/lib/data/store";
import { formatNumber, formatTaka } from "@/lib/format";
import { useAsync } from "@/lib/use-async";
import { ExportButton, LoadState } from "../bits";
import { loadLabels, type AdminProps } from "./admin-pages";

type Draft = { sku: string; nameBn: string; nameEn: string; category: ProductCategory; descriptionBn: string; descriptionEn: string; wholesalePrice: string; stock: string; images: string; active: boolean };
const blank: Draft = { sku: "", nameBn: "", nameEn: "", category: "frame", descriptionBn: "", descriptionEn: "", wholesalePrice: "", stock: "0", images: "", active: true };
const fromProduct = (p: Product): Draft => ({
  sku: p.sku,
  nameBn: p.name.bn,
  nameEn: p.name.en,
  category: p.category,
  descriptionBn: p.description.bn,
  descriptionEn: p.description.en,
  wholesalePrice: String(p.wholesalePrice),
  stock: String(p.stock),
  images: p.images.join("\n"),
  active: p.active,
});

export function AdminProducts({ locale, t }: AdminProps) {
  const a = t.adminStore;
  const [editing, setEditing] = useState<{ id?: string; d: Draft } | null>(null);
  const [saving, setSaving] = useState(false);
  const state = useAsync(async () => (await import("@/lib/data/store")).fetchProducts(true));
  const set = (k: keyof Draft) => (e: { target: { value: string } }) => setEditing((x) => (x ? { ...x, d: { ...x.d, [k]: e.target.value } } : x));

  async function onSave(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const d = editing.d;
    const price = Number(d.wholesalePrice);
    const stock = Number(d.stock);
    if (!d.nameEn.trim() || !d.nameBn.trim() || !Number.isFinite(price) || price < 0 || !Number.isFinite(stock)) return alert(t.dash.required);
    setSaving(true);
    try {
      await (await import("@/lib/data/store")).saveProduct(
        {
          sku: d.sku.trim(),
          nameBn: d.nameBn.trim(),
          nameEn: d.nameEn.trim(),
          category: d.category,
          descriptionBn: d.descriptionBn.trim(),
          descriptionEn: d.descriptionEn.trim(),
          wholesalePrice: price,
          stock: Math.floor(stock),
          images: d.images.split(/\s+/).filter((u) => /^https:\/\//.test(u)),
          active: d.active,
        },
        editing.id,
      );
      setEditing(null);
      state.retry();
    } catch (err) {
      console.error(err);
      alert(t.dash.saveFailed);
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(p: Product) {
    if (!confirm(t.dash.confirmDelete)) return;
    try {
      await (await import("@/lib/data/store")).deleteProduct(p.id);
      state.retry();
    } catch (err) {
      console.error(err);
      alert(t.dash.saveFailed);
    }
  }

  const input = (k: keyof Draft, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <div className="space-y-2">
      <Label htmlFor={`pr-${k}`}>{label}</Label>
      <Input id={`pr-${k}`} value={editing?.d[k] as string} onChange={set(k)} {...props} />
    </div>
  );

  return (
    <div className="space-y-6">
      {editing ? (
        <form onSubmit={onSave} noValidate className="space-y-5 rounded-2xl border bg-card p-6 shadow-sm">
          <h2 className="text-lg font-semibold">{editing.id ? a.editProduct : a.addProduct}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {input("nameBn", a.nameBn, { lang: "bn" })}
            {input("nameEn", a.nameEn, { lang: "en" })}
            {input("sku", t.store.sku)}
            <div className="space-y-2">
              <Label htmlFor="pr-category">{a.category}</Label>
              <NativeSelect id="pr-category" value={editing.d.category} onChange={set("category")}>
                {productCategories.map((c) => (
                  <option key={c} value={c}>
                    {t.store.categories[c]}
                  </option>
                ))}
              </NativeSelect>
            </div>
            {input("wholesalePrice", a.price, { inputMode: "decimal" })}
            {input("stock", a.stock, { inputMode: "numeric" })}
            <div className="space-y-2">
              <Label htmlFor="pr-descriptionBn">{a.descriptionBn}</Label>
              <Textarea id="pr-descriptionBn" className="min-h-20" value={editing.d.descriptionBn} onChange={set("descriptionBn")} lang="bn" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pr-descriptionEn">{a.descriptionEn}</Label>
              <Textarea id="pr-descriptionEn" className="min-h-20" value={editing.d.descriptionEn} onChange={set("descriptionEn")} lang="en" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="pr-images">{a.images}</Label>
            <Textarea id="pr-images" className="min-h-16 font-mono text-xs" value={editing.d.images} onChange={set("images")} />
          </div>
          <label className="flex items-center gap-2">
            <input type="checkbox" className="size-5 accent-[var(--primary)]" checked={editing.d.active} onChange={(e) => setEditing((x) => (x ? { ...x, d: { ...x.d, active: e.target.checked } } : x))} />
            {a.active}
          </label>
          <div className="flex gap-2">
            <Button type="submit" disabled={saving}>
              {saving ? t.dash.saving : t.dash.save}
            </Button>
            <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
              {t.dash.cancel}
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => setEditing({ d: blank })}>
            <Plus aria-hidden="true" />
            {a.addProduct}
          </Button>
          <div className="ml-auto">
            <ExportButton
              rows={state.data ?? []}
              filename="products"
              label={t.dash.exportCsv}
              columns={[
                { header: "sku", value: (r) => r.sku },
                { header: "nameEn", value: (r) => r.name.en },
                { header: "nameBn", value: (r) => r.name.bn },
                { header: "category", value: (r) => r.category },
                { header: "wholesalePrice", value: (r) => r.wholesalePrice },
                { header: "stock", value: (r) => r.stock },
                { header: "active", value: (r) => String(r.active) },
              ]}
            />
          </div>
        </div>
      )}
      <LoadState {...state} labels={loadLabels(t)} />
      {state.data && state.data.length === 0 ? <p className="text-muted-foreground">{t.dash.empty}</p> : null}
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[680px] text-sm">
          <thead className="bg-muted text-left">
            <tr>
              <th className="p-3">{a.nameEn}</th>
              <th className="p-3">{a.category}</th>
              <th className="p-3">{a.price}</th>
              <th className="p-3">{a.stock}</th>
              <th className="p-3">{t.dash.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {(state.data ?? []).map((p) => (
              <tr key={p.id}>
                <td className="p-3">
                  <p className="font-medium">{p.name[locale]}</p>
                  <p className="text-xs text-muted-foreground">
                    {p.sku || "—"} {!p.active ? <Badge variant="outline">{a.hidden}</Badge> : null}
                  </p>
                </td>
                <td className="p-3">{t.store.categories[p.category]}</td>
                <td className="p-3">{formatTaka(p.wholesalePrice, null, locale)}</td>
                <td className={`p-3 ${p.stock <= 0 ? "text-destructive" : ""}`}>{formatNumber(p.stock, locale)}</td>
                <td className="p-3">
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => setEditing({ id: p.id, d: fromProduct(p) })}>
                      <Pencil aria-hidden="true" />
                      {t.dash.edit}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => onDelete(p)}>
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
