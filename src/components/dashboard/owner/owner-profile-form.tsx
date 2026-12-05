"use client";

import { useState, type FormEvent } from "react";
import { Crosshair } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { Notice } from "@/components/site/notice";
import { services, treatments } from "@/config/catalog";
import type { Locale } from "@/i18n/config";
import type { ShopWithMeta } from "@/lib/data/dashboard";
import type { DayKey, Hours } from "@/lib/data/types";
import { dayKeys } from "@/lib/hours";
import { divisions, findDistrict, placeName } from "@/lib/locations";
import { normaliseBdMobile } from "@/lib/phone";
import type { OwnerStrings } from "./owner-pages";

type DayRow = { open: string; close: string; closed: boolean };

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

/** Owner edits their public profile. Status, verified badge, slug and counters stay admin-only (rules). */
export function OwnerProfileForm({ shop, locale, t }: { shop: ShopWithMeta; locale: Locale; t: OwnerStrings }) {
  const p = t.owner.profile;
  const [v, setV] = useState({
    nameBn: shop.name.bn,
    nameEn: shop.name.en,
    description: shop.description,
    phone: shop.phone ?? "",
    whatsapp: shop.whatsapp ?? "",
    addressBn: shop.address.bn,
    addressEn: shop.address.en,
    division: shop.division,
    district: shop.district,
    upazila: shop.upazila,
    lat: shop.lat?.toString() ?? "",
    lng: shop.lng?.toString() ?? "",
  });
  const [hours, setHours] = useState<Record<DayKey, DayRow>>(
    () =>
      Object.fromEntries(
        dayKeys.map((d) => {
          const h = shop.hours[d];
          return [d, h ? { open: h.open, close: h.close, closed: false } : { open: "10:00", close: "21:00", closed: Object.keys(shop.hours).length > 0 }];
        }),
      ) as Record<DayKey, DayRow>,
  );
  const [chosen, setChosen] = useState<string[]>(shop.services);
  const [treats, setTreats] = useState<string[]>(shop.treatments);
  const [prices, setPrices] = useState<Record<string, { min: string; max: string }>>(() =>
    Object.fromEntries(Object.entries(shop.priceRanges).map(([k, r]) => [k, { min: String(r?.min ?? ""), max: String(r?.max ?? "") }])),
  );
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error" | "invalid">("idle");
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) =>
    setV((x) => {
      const next = { ...x, [k]: e.target.value };
      if (k === "division") Object.assign(next, { district: "", upazila: "" });
      if (k === "district") next.upazila = "";
      return next;
    });
  const division = divisions.find((d) => d.key === v.division);
  const upazilas = findDistrict(v.district)?.district.upazilas ?? [];

  function useHere() {
    navigator.geolocation?.getCurrentPosition((pos) =>
      setV((x) => ({ ...x, lat: pos.coords.latitude.toFixed(6), lng: pos.coords.longitude.toFixed(6) })),
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const phone = v.phone.trim() ? normaliseBdMobile(v.phone) : null;
    const whatsapp = v.whatsapp.trim() ? normaliseBdMobile(v.whatsapp) : null;
    const lat = v.lat.trim() ? Number(v.lat) : null;
    const lng = v.lng.trim() ? Number(v.lng) : null;
    const badCoords = (lat !== null && !(lat >= 20 && lat <= 27)) || (lng !== null && !(lng >= 88 && lng <= 93)) || (lat === null) !== (lng === null);
    if (!v.nameBn.trim() || !v.nameEn.trim() || (v.phone.trim() && !phone) || (v.whatsapp.trim() && !whatsapp) || badCoords || !v.district) {
      setStatus("invalid");
      return;
    }
    const h: Hours = {};
    for (const d of dayKeys) h[d] = hours[d].closed ? null : { open: hours[d].open, close: hours[d].close };
    const priceRanges: Record<string, { min: number; max: number }> = {};
    for (const k of chosen) {
      const r = prices[k];
      const min = Number(r?.min);
      const max = Number(r?.max || r?.min);
      if (r?.min && Number.isFinite(min) && Number.isFinite(max) && min >= 0 && max >= min) priceRanges[k] = { min, max };
    }
    setStatus("saving");
    try {
      const { updateShopProfile } = await import("@/lib/data/dashboard");
      await updateShopProfile(shop.id, {
        nameBn: v.nameBn.trim(),
        nameEn: v.nameEn.trim(),
        description: v.description.trim().slice(0, 2000),
        phone,
        whatsapp,
        address: { bn: v.addressBn.trim(), en: v.addressEn.trim() },
        division: v.division,
        district: v.district,
        upazila: v.upazila,
        lat,
        lng,
        hours: h,
        services: chosen,
        treatments: treats,
        priceRanges,
      });
      setStatus("saved");
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  }

  const checkbox = (list: string[], setList: (f: (l: string[]) => string[]) => void, key: string, label: string) => (
    <label key={key} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3 has-checked:border-primary has-checked:bg-secondary">
      <input
        type="checkbox"
        className="size-5 accent-[var(--primary)]"
        checked={list.includes(key)}
        onChange={(e) => setList((l) => (e.target.checked ? [...l, key] : l.filter((x) => x !== key)))}
      />
      {label}
    </label>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-10">
      <section className="grid gap-5 sm:grid-cols-2">
        <Field id="p-nameBn" label={p.nameBn}>
          <Input id="p-nameBn" value={v.nameBn} onChange={set("nameBn")} maxLength={120} required lang="bn" />
        </Field>
        <Field id="p-nameEn" label={p.nameEn}>
          <Input id="p-nameEn" value={v.nameEn} onChange={set("nameEn")} maxLength={120} required lang="en" />
        </Field>
        <Field id="p-phone" label={p.phone}>
          <Input id="p-phone" type="tel" inputMode="tel" value={v.phone} onChange={set("phone")} placeholder="01XXXXXXXXX" />
        </Field>
        <Field id="p-whatsapp" label={p.whatsapp}>
          <Input id="p-whatsapp" type="tel" inputMode="tel" value={v.whatsapp} onChange={set("whatsapp")} placeholder="01XXXXXXXXX" />
        </Field>
        <div className="sm:col-span-2">
          <Field id="p-description" label={p.description}>
            <Textarea id="p-description" value={v.description} onChange={set("description")} maxLength={2000} />
          </Field>
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-lg font-semibold">{p.area}</h2>
        <div className="grid gap-5 sm:grid-cols-3">
          <Field id="p-division" label={t.finder.division}>
            <NativeSelect id="p-division" value={v.division} onChange={set("division")}>
              <option value="">—</option>
              {divisions.map((d) => (
                <option key={d.key} value={d.key}>
                  {placeName(d, locale)}
                </option>
              ))}
            </NativeSelect>
          </Field>
          <Field id="p-district" label={t.finder.district}>
            <NativeSelect id="p-district" value={v.district} onChange={set("district")} disabled={!division}>
              <option value="">—</option>
              {division?.districts.map((d) => (
                <option key={d.key} value={d.key}>
                  {placeName(d, locale)}
                </option>
              ))}
            </NativeSelect>
          </Field>
          {upazilas.length ? (
            <Field id="p-upazila" label={t.finder.upazila}>
              <NativeSelect id="p-upazila" value={v.upazila} onChange={set("upazila")}>
                <option value="">—</option>
                {upazilas.map((u) => (
                  <option key={u.key} value={u.key}>
                    {placeName(u, locale)}
                  </option>
                ))}
              </NativeSelect>
            </Field>
          ) : null}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="p-addressBn" label={p.addressBn}>
            <Textarea id="p-addressBn" className="min-h-20" value={v.addressBn} onChange={set("addressBn")} maxLength={300} lang="bn" />
          </Field>
          <Field id="p-addressEn" label={p.addressEn}>
            <Textarea id="p-addressEn" className="min-h-20" value={v.addressEn} onChange={set("addressEn")} maxLength={300} lang="en" />
          </Field>
        </div>
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">{p.location}</legend>
          <div className="flex flex-wrap items-end gap-3">
            <Field id="p-lat" label={p.lat}>
              <Input id="p-lat" inputMode="decimal" className="w-40" value={v.lat} onChange={set("lat")} placeholder="23.7465" />
            </Field>
            <Field id="p-lng" label={p.lng}>
              <Input id="p-lng" inputMode="decimal" className="w-40" value={v.lng} onChange={set("lng")} placeholder="90.3760" />
            </Field>
            <Button type="button" variant="outline" onClick={useHere}>
              <Crosshair aria-hidden="true" />
              {p.useHere}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">{p.locationHint}</p>
        </fieldset>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{p.hours}</h2>
        <div className="divide-y rounded-xl border">
          {dayKeys.map((d) => (
            <div key={d} className="flex flex-wrap items-center gap-3 px-4 py-2">
              <span className="w-28 font-medium">{t.days[d]}</span>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" className="size-4 accent-[var(--primary)]" checked={hours[d].closed} onChange={(e) => setHours((h) => ({ ...h, [d]: { ...h[d], closed: e.target.checked } }))} />
                {p.closed}
              </label>
              {!hours[d].closed ? (
                <>
                  <Input type="time" aria-label={`${t.days[d]} ${p.opens}`} className="w-32" value={hours[d].open} onChange={(e) => setHours((h) => ({ ...h, [d]: { ...h[d], open: e.target.value } }))} />
                  <span aria-hidden="true">–</span>
                  <Input type="time" aria-label={`${t.days[d]} ${p.closes}`} className="w-32" value={hours[d].close} onChange={(e) => setHours((h) => ({ ...h, [d]: { ...h[d], close: e.target.value } }))} />
                </>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{p.services}</h2>
        <div className="grid gap-2 sm:grid-cols-2">{services.map((s) => checkbox(chosen, setChosen, s.key, locale === "bn" ? s.nameBn : s.nameEn))}</div>
      </section>

      {chosen.length ? (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">{p.prices}</h2>
          <div className="divide-y rounded-xl border">
            {services
              .filter((s) => chosen.includes(s.key))
              .map((s) => (
                <div key={s.key} className="flex flex-wrap items-center gap-3 px-4 py-2">
                  <span className="w-44">{locale === "bn" ? s.nameBn : s.nameEn}</span>
                  <Input inputMode="numeric" aria-label={`${s.nameEn} ${p.min}`} placeholder={p.min} className="w-28" value={prices[s.key]?.min ?? ""} onChange={(e) => setPrices((x) => ({ ...x, [s.key]: { min: e.target.value, max: x[s.key]?.max ?? "" } }))} />
                  <Input inputMode="numeric" aria-label={`${s.nameEn} ${p.max}`} placeholder={p.max} className="w-28" value={prices[s.key]?.max ?? ""} onChange={(e) => setPrices((x) => ({ ...x, [s.key]: { min: x[s.key]?.min ?? "", max: e.target.value } }))} />
                </div>
              ))}
          </div>
        </section>
      ) : null}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">{p.treatments}</h2>
        <div className="grid gap-2 sm:grid-cols-2">{treatments.map((x) => checkbox(treats, setTreats, x.key, locale === "bn" ? x.nameBn : x.nameEn))}</div>
      </section>

      <Notice variant="placeholder">{p.photosNote}</Notice>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-3 border-t bg-background/95 px-4 py-3 backdrop-blur">
        <Button type="submit" disabled={status === "saving"}>
          {status === "saving" ? t.dash.saving : t.dash.save}
        </Button>
        <p role="status" aria-live="polite" className="text-sm">
          {status === "saved" ? p.savedNote : status === "error" ? t.dash.saveFailed : status === "invalid" ? p.invalid : ""}
        </p>
      </div>
    </form>
  );
}
