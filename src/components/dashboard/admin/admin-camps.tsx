"use client";

import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import type { Camp, CampService } from "@/lib/data/types";
import { formatDate, formatNumber } from "@/lib/format";
import { useAsync } from "@/lib/use-async";
import { ExportButton, LoadState } from "../bits";
import { loadLabels, type AdminProps } from "./admin-pages";

const services: CampService[] = ["vision_test", "free_glasses", "referral"];
const statuses = ["upcoming", "closed", "cancelled"] as const;
type Draft = Record<"titleBn" | "titleEn" | "date" | "addressBn" | "addressEn" | "lat" | "lng" | "partner" | "capacity" | "registeredCount" | "screened" | "glassesGiven" | "referrals" | "photos", string> & {
  services: CampService[];
  status: Camp["status"];
};
const blank: Draft = { titleBn: "", titleEn: "", date: "", addressBn: "", addressEn: "", lat: "", lng: "", partner: "", capacity: "", registeredCount: "0", screened: "", glassesGiven: "", referrals: "", photos: "", services: ["vision_test"], status: "upcoming" };
const day = (ms: number) => new Date(ms + 6 * 3600_000).toISOString().slice(0, 10);
const num = (s: string) => (s.trim() && Number.isFinite(Number(s)) ? Number(s) : null);

function fromCamp(c: Camp): Draft {
  return {
    titleBn: c.title.bn,
    titleEn: c.title.en,
    date: day(c.date),
    addressBn: c.address.bn,
    addressEn: c.address.en,
    lat: c.lat?.toString() ?? "",
    lng: c.lng?.toString() ?? "",
    partner: c.partner ?? "",
    capacity: c.capacity?.toString() ?? "",
    registeredCount: String(c.registeredCount),
    screened: c.results?.screened?.toString() ?? "",
    glassesGiven: c.results?.glassesGiven?.toString() ?? "",
    referrals: c.results?.referrals?.toString() ?? "",
    photos: c.photos.join("\n"),
    services: c.services,
    status: c.status,
  };
}

export function AdminCamps({ locale, t }: AdminProps) {
  const c = t.admin.camps;
  const [editing, setEditing] = useState<{ id?: string; d: Draft } | null>(null);
  const [saving, setSaving] = useState(false);
  const [showRegs, setShowRegs] = useState<string | null>(null);
  const state = useAsync(async () => {
    const d = await import("@/lib/data/dashboard");
    const [camps, regs] = await Promise.all([d.fetchAllCamps(), d.fetchAllRegistrations()]);
    return { camps, regs };
  });
  const set = (k: keyof Draft) => (e: { target: { value: string } }) => setEditing((x) => (x ? { ...x, d: { ...x.d, [k]: e.target.value } } : x));

  async function onSave(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const d = editing.d;
    if (!d.titleBn.trim() || !d.titleEn.trim() || !d.date || !d.addressBn.trim()) return alert(t.dash.required);
    const results = { screened: num(d.screened) ?? undefined, glassesGiven: num(d.glassesGiven) ?? undefined, referrals: num(d.referrals) ?? undefined };
    const cleanResults = Object.fromEntries(Object.entries(results).filter(([, v]) => v !== undefined));
    setSaving(true);
    try {
      await (await import("@/lib/data/dashboard")).saveCamp(
        {
          titleBn: d.titleBn.trim(),
          titleEn: d.titleEn.trim(),
          date: Date.parse(`${d.date}T09:00:00+06:00`),
          addressBn: d.addressBn.trim(),
          addressEn: d.addressEn.trim() || d.addressBn.trim(),
          lat: num(d.lat),
          lng: num(d.lng),
          partner: d.partner.trim(),
          services: d.services,
          capacity: num(d.capacity),
          registeredCount: num(d.registeredCount) ?? 0,
          status: d.status,
          results: Object.keys(cleanResults).length ? cleanResults : null,
          photos: d.photos.split(/\s+/).filter((u) => /^https:\/\//.test(u)),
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

  async function onDelete(camp: Camp) {
    if (!confirm(t.dash.confirmDelete)) return;
    try {
      await (await import("@/lib/data/dashboard")).deleteCamp(camp.id);
      state.retry();
    } catch (err) {
      console.error(err);
      alert(t.dash.saveFailed);
    }
  }

  const input = (k: keyof Draft, label: string, props: React.ComponentProps<typeof Input> = {}) => (
    <div className="space-y-2">
      <Label htmlFor={`c-${k}`}>{label}</Label>
      <Input id={`c-${k}`} value={editing?.d[k] as string} onChange={set(k)} {...props} />
    </div>
  );

  const regsFor = (campId: string) => (state.data?.regs ?? []).filter((r) => r.path.split("/")[1] === campId);

  return (
    <div className="space-y-6">
      {editing ? (
        <form onSubmit={onSave} noValidate className="space-y-5 rounded-2xl border bg-card p-6 shadow-sm">
          <h2 className="text-lg font-semibold">{editing.id ? c.editTitle : c.add}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {input("titleBn", c.titleBn, { lang: "bn" })}
            {input("titleEn", c.titleEn, { lang: "en" })}
            {input("date", c.date, { type: "date" })}
            <div className="space-y-2">
              <Label htmlFor="c-status">{t.dash.status}</Label>
              <NativeSelect id="c-status" value={editing.d.status} onChange={set("status")}>
                {statuses.map((s) => (
                  <option key={s} value={s}>
                    {c.statuses[s]}
                  </option>
                ))}
              </NativeSelect>
            </div>
            {input("addressBn", c.addressBn, { lang: "bn" })}
            {input("addressEn", c.addressEn, { lang: "en" })}
            {input("lat", t.owner.profile.lat, { inputMode: "decimal" })}
            {input("lng", t.owner.profile.lng, { inputMode: "decimal" })}
            {input("partner", c.partner)}
            <div className="grid grid-cols-2 gap-4">
              {input("capacity", c.capacity, { inputMode: "numeric" })}
              {input("registeredCount", c.registered, { inputMode: "numeric" })}
            </div>
          </div>
          <fieldset className="flex flex-wrap gap-2">
            <legend className="mb-2 text-sm font-medium">{t.finder.services}</legend>
            {services.map((s) => (
              <label key={s} className="flex min-h-11 items-center gap-2 rounded-full border px-3 has-checked:border-primary has-checked:bg-secondary">
                <input
                  type="checkbox"
                  className="size-4 accent-[var(--primary)]"
                  checked={editing.d.services.includes(s)}
                  onChange={(e) => setEditing((x) => (x ? { ...x, d: { ...x.d, services: e.target.checked ? [...x.d.services, s] : x.d.services.filter((y) => y !== s) } } : x))}
                />
                {t.camps.services[s]}
              </label>
            ))}
          </fieldset>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">{c.results}</legend>
            <div className="grid gap-4 sm:grid-cols-3">
              {input("screened", t.camps.results.screened, { inputMode: "numeric" })}
              {input("glassesGiven", t.camps.results.glassesGiven, { inputMode: "numeric" })}
              {input("referrals", t.camps.results.referrals, { inputMode: "numeric" })}
            </div>
          </fieldset>
          <div className="space-y-2">
            <Label htmlFor="c-photos">{c.photos}</Label>
            <Textarea id="c-photos" value={editing.d.photos} onChange={set("photos")} className="min-h-20 font-mono text-xs" />
          </div>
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
        <Button onClick={() => setEditing({ d: blank })}>
          <Plus aria-hidden="true" />
          {c.add}
        </Button>
      )}

      <LoadState {...state} labels={loadLabels(t)} />
      {state.data && state.data.camps.length === 0 ? <p className="text-muted-foreground">{t.dash.empty}</p> : null}
      <ul className="space-y-4">
        {(state.data?.camps ?? []).map((camp) => {
          const regs = regsFor(camp.id);
          return (
            <li key={camp.id} className="space-y-3 rounded-xl border bg-card p-5 shadow-sm">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-semibold">{camp.title[locale]}</h2>
                <Badge variant={camp.status === "upcoming" ? "verified" : "outline"}>{c.statuses[camp.status]}</Badge>
                {camp.isDemo ? <Badge variant="demo">{t.common.demo}</Badge> : null}
              </div>
              <p className="text-sm text-muted-foreground">
                {formatDate(camp.date, locale)} · {camp.address[locale]} · {c.registrations}: {formatNumber(regs.length, locale)}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => setEditing({ id: camp.id, d: fromCamp(camp) })}>
                  <Pencil aria-hidden="true" />
                  {t.dash.edit}
                </Button>
                <Button size="sm" variant="outline" onClick={() => setShowRegs(showRegs === camp.id ? null : camp.id)} aria-expanded={showRegs === camp.id}>
                  {c.registrations} ({formatNumber(regs.length, locale)})
                </Button>
                <ExportButton
                  rows={regs}
                  filename={`camp-${camp.id}-registrations`}
                  label={t.dash.exportCsv}
                  columns={[
                    { header: "name", value: (r) => String(r.name ?? "") },
                    { header: "phone", value: (r) => String(r.phone ?? "") },
                    { header: "ageGroup", value: (r) => String(r.ageGroup ?? "") },
                    { header: "area", value: (r) => String(r.area ?? "") },
                    { header: "createdAt", value: (r) => (r.createdAt ? new Date(r.createdAt).toISOString() : "") },
                  ]}
                />
                <Button size="sm" variant="ghost" onClick={() => onDelete(camp)}>
                  <Trash2 aria-hidden="true" />
                  {t.dash.delete}
                </Button>
              </div>
              {showRegs === camp.id ? (
                regs.length ? (
                  <ul className="divide-y rounded-lg border text-sm">
                    {regs.map((r) => (
                      <li key={r.id} className="flex flex-wrap gap-x-4 px-3 py-2">
                        <span className="font-medium">{String(r.name ?? "")}</span>
                        <span>{String(r.phone ?? "")}</span>
                        <span className="text-muted-foreground">{String(r.area ?? "")}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">{t.dash.empty}</p>
                )
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
