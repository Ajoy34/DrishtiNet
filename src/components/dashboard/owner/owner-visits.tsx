"use client";

import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Notice } from "@/components/site/notice";
import { VisitCard } from "@/components/visits/visit-card";
import type { Locale } from "@/i18n/config";
import type { DoctorVisit } from "@/lib/data/types";
import { useAsync } from "@/lib/use-async";
import type { OwnerStrings } from "./owner-pages";

type Draft = { name: string; qualification: string; bmdcRegNo: string; specialty: string; date: string; startTime: string; endTime: string; fee: string; slots: string };
const blank: Draft = { name: "", qualification: "", bmdcRegNo: "", specialty: "", date: "", startTime: "10:00", endTime: "13:00", fee: "", slots: "" };

/** yyyy-mm-dd in Bangladesh time ↔ epoch ms at 00:00 Dhaka. */
const toDhakaDay = (ms: number) => new Date(ms + 6 * 3600_000).toISOString().slice(0, 10);
const fromDhakaDay = (day: string) => Date.parse(`${day}T00:00:00+06:00`);

function fromVisit(v: DoctorVisit): Draft {
  return {
    name: v.doctor.name,
    qualification: v.doctor.qualification,
    bmdcRegNo: v.doctor.bmdcRegNo,
    specialty: v.doctor.specialty,
    date: toDhakaDay(v.date),
    startTime: v.startTime,
    endTime: v.endTime,
    fee: v.fee?.toString() ?? "",
    slots: v.slots?.toString() ?? "",
  };
}

export function OwnerVisits({ shopId, locale, t }: { shopId: string; locale: Locale; t: OwnerStrings }) {
  const vt = t.owner.visits;
  const [editing, setEditing] = useState<{ id?: string; draft: Draft } | null>(null);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const { data, error, loading, retry } = useAsync(async () => {
    const { fetchVisits } = await import("@/lib/data/dashboard");
    return fetchVisits(shopId);
  }, [shopId]);

  async function onSave(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const d = editing.draft;
    if (!d.name.trim() || !d.bmdcRegNo.trim() || !d.date || !d.startTime || !d.endTime) {
      setProblem(t.forms.required);
      return;
    }
    setSaving(true);
    setProblem(null);
    try {
      const { saveVisit } = await import("@/lib/data/dashboard");
      const fee = d.fee.trim() ? Number(d.fee) : null;
      const slots = d.slots.trim() ? Number(d.slots) : null;
      await saveVisit(
        shopId,
        {
          doctor: { name: d.name.trim(), qualification: d.qualification.trim(), bmdcRegNo: d.bmdcRegNo.trim(), specialty: d.specialty.trim() },
          date: fromDhakaDay(d.date),
          startTime: d.startTime,
          endTime: d.endTime,
          fee: fee != null && Number.isFinite(fee) ? fee : null,
          slots: slots != null && Number.isFinite(slots) ? slots : null,
        },
        editing.id,
      );
      setEditing(null);
      retry();
    } catch (err) {
      console.error(err);
      setProblem(t.dash.saveFailed);
    } finally {
      setSaving(false);
    }
  }

  async function onDelete(v: DoctorVisit) {
    if (!confirm(t.dash.confirmDelete)) return;
    try {
      const { deleteVisit } = await import("@/lib/data/dashboard");
      await deleteVisit(shopId, v.id);
      retry();
    } catch (err) {
      console.error(err);
      alert(t.dash.saveFailed);
    }
  }

  const field = (k: keyof Draft, label: string, props: React.ComponentProps<typeof Input> = {}, hint?: string) => (
    <div className="space-y-2">
      <Label htmlFor={`v-${k}`}>{label}</Label>
      <Input id={`v-${k}`} value={editing?.draft[k] ?? ""} onChange={(e) => setEditing((x) => (x ? { ...x, draft: { ...x.draft, [k]: e.target.value } } : x))} {...props} />
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );

  if (loading) return <p className="text-muted-foreground">{t.dash.loading}</p>;
  if (error)
    return (
      <Notice variant="warning">
        <p>{t.common.error}</p>
        <Button size="sm" variant="outline" onClick={retry}>
          {t.common.retry}
        </Button>
      </Notice>
    );

  const today = new Date().setHours(0, 0, 0, 0);
  const upcoming = (data ?? []).filter((v) => v.date >= today);
  const past = (data ?? []).filter((v) => v.date < today).reverse();

  return (
    <div className="space-y-8">
      {editing ? (
        <form onSubmit={onSave} noValidate className="space-y-5 rounded-2xl border bg-card p-6 shadow-sm">
          <h2 className="text-lg font-semibold">{editing.id ? vt.editTitle : vt.add}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {field("name", vt.doctorName, { maxLength: 80 })}
            {field("bmdcRegNo", vt.bmdc, { maxLength: 30 }, vt.bmdcHint)}
            {field("qualification", vt.qualification, { maxLength: 120 })}
            {field("specialty", vt.specialty, { maxLength: 80 })}
            {field("date", vt.date, { type: "date" })}
            <div className="grid grid-cols-2 gap-4">
              {field("startTime", vt.start, { type: "time" })}
              {field("endTime", vt.end, { type: "time" })}
            </div>
            {field("fee", vt.fee, { inputMode: "numeric" })}
            {field("slots", vt.slots, { inputMode: "numeric" })}
          </div>
          {problem ? <p role="alert" className="text-sm text-destructive">{problem}</p> : null}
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
        <Button onClick={() => setEditing({ draft: blank })}>
          <Plus aria-hidden="true" />
          {vt.add}
        </Button>
      )}

      {[
        { title: vt.upcoming, list: upcoming },
        { title: vt.past, list: past },
      ].map(({ title, list }) => (
        <section key={title}>
          <h2 className="mb-3 text-xl font-bold text-primary">{title}</h2>
          {list.length === 0 ? (
            <p className="text-muted-foreground">{t.dash.empty}</p>
          ) : (
            <ul className="grid gap-4 md:grid-cols-2">
              {list.map((v) => (
                <li key={v.id}>
                  <VisitCard visit={v} locale={locale} s={t.shopStrings}>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => setEditing({ id: v.id, draft: fromVisit(v) })}>
                        <Pencil aria-hidden="true" />
                        {t.dash.edit}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => onDelete(v)}>
                        <Trash2 aria-hidden="true" />
                        {t.dash.delete}
                      </Button>
                    </div>
                  </VisitCard>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
