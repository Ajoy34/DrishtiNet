"use client";

import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Notice } from "@/components/site/notice";
import { Textarea } from "@/components/ui/textarea";
import { useAsync } from "@/lib/use-async";
import { LoadState } from "../bits";
import { loadLabels, type AdminProps } from "./admin-pages";

type Draft = { titleBn: string; titleEn: string; descriptionBn: string; descriptionEn: string; order: string };
const blank: Draft = { titleBn: "", titleEn: "", descriptionBn: "", descriptionEn: "", order: "1" };

export function AdminTiers({ locale, t }: AdminProps) {
  const tt = t.admin.tiers;
  const [editing, setEditing] = useState<{ id?: string; d: Draft } | null>(null);
  const state = useAsync(async () => (await import("@/lib/data/dashboard")).fetchTiers());
  const set = (k: keyof Draft) => (e: { target: { value: string } }) => setEditing((x) => (x ? { ...x, d: { ...x.d, [k]: e.target.value } } : x));

  async function onSave(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const d = editing.d;
    if (!d.titleBn.trim() || !d.titleEn.trim()) return alert(t.dash.required);
    try {
      await (await import("@/lib/data/dashboard")).saveTier(
        { titleBn: d.titleBn.trim(), titleEn: d.titleEn.trim(), descriptionBn: d.descriptionBn.trim(), descriptionEn: d.descriptionEn.trim(), order: Number(d.order) || 0 },
        editing.id,
      );
      setEditing(null);
      state.retry();
    } catch (err) {
      console.error(err);
      alert(t.dash.saveFailed);
    }
  }

  async function onDelete(id: string) {
    if (!confirm(t.dash.confirmDelete)) return;
    try {
      await (await import("@/lib/data/dashboard")).deleteTier(id);
      state.retry();
    } catch (err) {
      console.error(err);
      alert(t.dash.saveFailed);
    }
  }

  const field = (k: keyof Draft, label: string, area = false) => (
    <div className="space-y-2">
      <Label htmlFor={`t-${k}`}>{label}</Label>
      {area ? <Textarea id={`t-${k}`} className="min-h-20" value={editing?.d[k]} onChange={set(k)} /> : <Input id={`t-${k}`} value={editing?.d[k]} onChange={set(k)} />}
    </div>
  );

  return (
    <div className="space-y-6">
      <Notice variant="info">{tt.intro}</Notice>
      {editing ? (
        <form onSubmit={onSave} noValidate className="space-y-4 rounded-2xl border bg-card p-6 shadow-sm">
          <div className="grid gap-4 sm:grid-cols-2">
            {field("titleBn", tt.titleBn)}
            {field("titleEn", tt.titleEn)}
            {field("descriptionBn", tt.descriptionBn, true)}
            {field("descriptionEn", tt.descriptionEn, true)}
            {field("order", tt.order)}
          </div>
          <div className="flex gap-2">
            <Button type="submit">{t.dash.save}</Button>
            <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
              {t.dash.cancel}
            </Button>
          </div>
        </form>
      ) : (
        <Button onClick={() => setEditing({ d: blank })}>
          <Plus aria-hidden="true" />
          {tt.add}
        </Button>
      )}
      <LoadState {...state} labels={loadLabels(t)} />
      {state.data && state.data.length === 0 ? <p className="text-muted-foreground">{t.dash.empty}</p> : null}
      <ul className="grid gap-4 md:grid-cols-2">
        {(state.data ?? []).map((tier) => (
          <li key={tier.id} className="space-y-2 rounded-xl border bg-card p-5 shadow-sm">
            <h2 className="font-semibold">{tier.title[locale]}</h2>
            <p className="text-sm text-muted-foreground">{tier.description[locale]}</p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setEditing({
                    id: tier.id,
                    d: { titleBn: tier.title.bn, titleEn: tier.title.en, descriptionBn: tier.description.bn, descriptionEn: tier.description.en, order: String(tier.order) },
                  })
                }
              >
                <Pencil aria-hidden="true" />
                {t.dash.edit}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => onDelete(tier.id)}>
                <Trash2 aria-hidden="true" />
                {t.dash.delete}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
