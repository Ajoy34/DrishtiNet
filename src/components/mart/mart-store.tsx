"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useState, type FormEvent } from "react";
import { CalendarDays, Glasses, Minus, Pill, Plus, Search, ShoppingBag, Stethoscope, Sun, Trash2, Droplets, CircleDot, ScanEye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { Notice } from "@/components/site/notice";
import { Reveal } from "@/components/site/motion";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { MartCategory, MartItem } from "@/lib/data/mart";
import { formatDate, formatNumber, formatTaka, formatTime } from "@/lib/format";
import { shopHref } from "@/lib/links";
import { divisions, placeName } from "@/lib/locations";
import { formatBdMobile } from "@/lib/phone";
import { useAsync } from "@/lib/use-async";
import { fill } from "@/lib/utils";
import { checkName, checkPhone, checkRequired } from "@/lib/validation";

type Strings = Pick<Dictionary, "mart" | "forms" | "common">;
type Cart = Record<string, number>;
const CART_KEY = "dn_mart_cart";
const categoryIcon: Record<MartCategory, typeof Glasses> = {
  glasses: Glasses,
  lenses: ScanEye,
  sunglasses: Sun,
  contact_lenses: CircleDot,
  eye_care: Droplets,
  medicine: Pill,
};
const categories: (MartCategory | "all")[] = ["all", "glasses", "lenses", "sunglasses", "contact_lenses", "eye_care", "medicine"];

export function MartStore({ locale, t, builtSlugs }: { locale: Locale; t: Strings; builtSlugs: string[] }) {
  const m = t.mart;
  const uid = useId();
  const built = useMemo(() => new Set(builtSlugs), [builtSlugs]);
  const [category, setCategory] = useState<MartCategory | "all">("all");
  const [q, setQ] = useState("");
  const [cart, setCart] = useState<Cart>({});
  const [form, setForm] = useState({ name: "", phone: "", district: "", address: "", note: "", prescription: "" });
  const [status, setStatus] = useState<"idle" | "placing" | "placed" | "error" | "invalid">("idle");
  const [placedPhone, setPlacedPhone] = useState("");
  const items = useAsync(async () => (await import("@/lib/data/mart")).fetchMartItems());
  const doctors = useAsync(async () => (await import("@/lib/data/client")).fetchAllUpcomingVisits());

  // Restore the cart after the page loads (browser only).
  useEffect(() => {
    const id = setTimeout(() => {
      try {
        setCart(JSON.parse(localStorage.getItem(CART_KEY) ?? "{}") as Cart);
      } catch {
        // ignore
      }
    }, 0);
    return () => clearTimeout(id);
  }, []);
  function update(next: Cart) {
    setCart(next);
    if (status !== "placing") setStatus("idle");
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  const setQty = (id: string, qty: number) => {
    const next = { ...cart };
    const v = Math.max(0, Math.min(99, Math.floor(qty) || 0));
    if (v) next[id] = v;
    else delete next[id];
    update(next);
  };

  const all = useMemo(() => items.data ?? [], [items.data]);
  const needle = q.trim().toLowerCase();
  const shown = all.filter(
    (i) => (category === "all" || i.category === category) && (!needle || `${i.name.en} ${i.name.bn} ${i.description.en} ${i.description.bn}`.toLowerCase().includes(needle)),
  );
  const lines = Object.entries(cart).flatMap(([id, qty]) => {
    const it = all.find((x) => x.id === id);
    return it ? [{ it, qty }] : [];
  });
  const total = lines.reduce((s, l) => s + l.qty * l.it.price, 0);
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const needsRx = lines.some((l) => l.it.rxRequired);
  const anySample = all.some((i) => i.isSample);
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  async function place(e: FormEvent) {
    e.preventDefault();
    const phone = checkPhone(form.phone);
    if (checkName(form.name) || phone.error || !form.district || checkRequired(form.address, 5) || (needsRx && checkRequired(form.prescription, 3))) {
      setStatus("invalid");
      return;
    }
    setStatus("placing");
    try {
      const [{ placeMartOrder }, { hasSignedInHint }] = await Promise.all([import("@/lib/data/mart"), import("@/lib/auth/client-session")]);
      let userUid: string | undefined;
      if (hasSignedInHint()) userUid = (await import("@/lib/firebase/client")).getClientAuth().currentUser?.uid;
      await placeMartOrder({
        cart,
        name: form.name.trim(),
        phone: phone.e164!,
        district: form.district,
        address: form.address.trim(),
        note: form.note.trim() || undefined,
        prescriptionNote: needsRx ? form.prescription.trim() : undefined,
        userUid,
      });
      setPlacedPhone(formatBdMobile(phone.e164!));
      update({});
      setStatus("placed");
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  }

  const num = (n: number) => formatNumber(n, locale);

  return (
    <div className="space-y-10">
      {/* Filters */}
      <div className="sticky top-16 z-20 -mx-4 space-y-3 border-b bg-background/95 px-4 py-3 backdrop-blur">
        <div className="relative">
          <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" aria-label={m.search} placeholder={m.search} className="pl-10" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label={m.categories.all}>
          {categories.map((c) => {
            const Icon = c === "all" ? ShoppingBag : categoryIcon[c];
            return (
              <Button key={c} size="sm" variant={category === c ? "default" : "outline"} aria-pressed={category === c} onClick={() => setCategory(c)} className="shrink-0 rounded-full">
                <Icon aria-hidden="true" />
                {m.categories[c]}
              </Button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          {anySample ? <Notice variant="placeholder">{m.sampleNote}</Notice> : null}
          {items.loading ? (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }, (_, i) => (
                <li key={i} className="h-72 animate-pulse rounded-2xl border bg-muted" />
              ))}
            </ul>
          ) : items.error ? (
            <Notice variant="warning">
              <p>{t.common.error}</p>
              <Button size="sm" variant="outline" onClick={items.retry}>
                {t.common.retry}
              </Button>
            </Notice>
          ) : null}

          {category === "medicine" ? (
            <section className="space-y-4 rounded-2xl border-2 border-primary/20 bg-secondary/60 p-6">
              <h2 className="flex items-center gap-2 text-xl font-bold text-primary">
                <Pill aria-hidden="true" className="size-6" />
                {m.medicineTitle}
              </h2>
              <p>{m.medicineBody}</p>
              <EnquiryForm topic="medicine" t={t.forms} sentText={m.medicineSent} messageLabel={m.medicineMessage} />
            </section>
          ) : null}

          {items.data && shown.length === 0 && category !== "medicine" ? <p className="text-muted-foreground">{m.empty}</p> : null}
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((it, i) => (
              <Reveal as="li" key={it.id} delay={(i % 6) * 60}>
                <ProductCard it={it} qty={cart[it.id] ?? 0} setQty={(v) => setQty(it.id, v)} locale={locale} m={m} />
              </Reveal>
            ))}
          </ul>
        </div>

        {/* Order panel */}
        <aside className="h-fit space-y-4 rounded-2xl border bg-card p-5 shadow-lg lg:sticky lg:top-36" aria-labelledby={`${uid}-cart`}>
          <h2 id={`${uid}-cart`} className="flex items-center justify-between text-lg font-bold text-primary">
            <span className="flex items-center gap-2">
              <ShoppingBag aria-hidden="true" className="size-5" />
              {m.cart}
            </span>
            {count ? <Badge>{fill(m.items, { n: num(count) })}</Badge> : null}
          </h2>
          {status === "placed" ? <Notice variant="info">{fill(m.placed, { phone: placedPhone })}</Notice> : null}
          {lines.length === 0 ? (
            <p className="text-sm text-muted-foreground">{m.cartEmpty}</p>
          ) : (
            <form onSubmit={place} noValidate className="space-y-4">
              <ul className="divide-y text-sm">
                {lines.map(({ it, qty }) => (
                  <li key={it.id} className="flex items-center gap-2 py-2">
                    <span className="flex-1">
                      {it.name[locale]} <span className="text-muted-foreground">× {num(qty)}</span>
                    </span>
                    <span className="font-medium">{formatTaka(qty * it.price, null, locale)}</span>
                    <Button type="button" size="icon-sm" variant="ghost" aria-label={`${m.remove}: ${it.name[locale]}`} onClick={() => setQty(it.id, 0)}>
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </li>
                ))}
              </ul>
              <p className="flex justify-between border-t pt-3 text-lg font-bold">
                <span>{m.total}</span>
                <span>{formatTaka(total, null, locale)}</span>
              </p>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor={`${uid}-name`}>{t.forms.name}</Label>
                  <Input id={`${uid}-name`} autoComplete="name" value={form.name} onChange={set("name")} maxLength={80} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`${uid}-phone`}>{t.forms.phone}</Label>
                  <Input id={`${uid}-phone`} type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" value={form.phone} onChange={set("phone")} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`${uid}-district`}>{m.district}</Label>
                  <NativeSelect id={`${uid}-district`} value={form.district} onChange={set("district")}>
                    <option value="">—</option>
                    {divisions.map((d) => (
                      <optgroup key={d.key} label={placeName(d, locale)}>
                        {d.districts.map((x) => (
                          <option key={x.key} value={x.key}>
                            {placeName(x, locale)}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </NativeSelect>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`${uid}-address`}>{m.address}</Label>
                  <Textarea id={`${uid}-address`} className="min-h-16" autoComplete="street-address" value={form.address} onChange={set("address")} maxLength={300} />
                </div>
                {needsRx ? (
                  <div className="space-y-1.5">
                    <Label htmlFor={`${uid}-rx`}>{m.prescription}</Label>
                    <Textarea id={`${uid}-rx`} className="min-h-16" value={form.prescription} onChange={set("prescription")} maxLength={500} aria-describedby={`${uid}-rx-hint`} />
                    <p id={`${uid}-rx-hint`} className="text-xs text-muted-foreground">{m.prescriptionHint}</p>
                  </div>
                ) : null}
                <div className="space-y-1.5">
                  <Label htmlFor={`${uid}-note`}>
                    {m.note} <span className="font-normal text-muted-foreground">({t.forms.optional})</span>
                  </Label>
                  <Textarea id={`${uid}-note`} className="min-h-14" value={form.note} onChange={set("note")} maxLength={500} />
                </div>
              </div>
              <p className="rounded-lg bg-muted p-2 text-sm font-medium">{m.payment}</p>
              {status === "invalid" ? <p role="alert" className="text-sm text-destructive">{t.forms.required}</p> : null}
              {status === "error" ? <p role="alert" className="text-sm text-destructive">{m.failed}</p> : null}
              <Button type="submit" variant="cta" size="lg" className="w-full" disabled={status === "placing"}>
                {status === "placing" ? m.placing : m.place}
              </Button>
              <p className="text-xs text-muted-foreground">{t.forms.privacyNote}</p>
            </form>
          )}
        </aside>
      </div>

      {/* Visiting doctors (real schedule from partner shops) */}
      <section aria-labelledby="mart-doctors" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="mart-doctors" className="flex items-center gap-2 text-2xl font-bold text-primary">
              <Stethoscope aria-hidden="true" className="size-7" />
              {m.doctorsTitle}
            </h2>
            <p className="text-muted-foreground">{m.doctorsBody}</p>
          </div>
          <Link href={href(locale, "/doctor-visits")} className={buttonVariants({ variant: "outline", size: "sm" })}>
            {m.seeAllDoctors}
          </Link>
        </div>
        {doctors.loading ? <p className="text-muted-foreground">{t.common.loading}</p> : null}
        {doctors.data && doctors.data.length === 0 ? <p className="text-muted-foreground">{m.noDoctors}</p> : null}
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(doctors.data ?? []).slice(0, 6).map(({ shop, visit }, i) => (
            <Reveal as="li" key={`${shop.id}-${visit.id}`} delay={i * 60} className="space-y-2 rounded-2xl border bg-card p-4 shadow-sm">
              <p className="font-semibold">{visit.doctor.name}</p>
              {visit.doctor.qualification ? <p className="text-sm text-muted-foreground">{visit.doctor.qualification}</p> : null}
              <p className="flex items-center gap-1.5 text-sm font-medium text-primary">
                <CalendarDays aria-hidden="true" className="size-4" />
                {formatDate(visit.date, locale)}
                {visit.startTime ? ` · ${formatTime(visit.startTime, locale)}` : ""}
              </p>
              <Link href={shopHref(locale, shop.slug, built)} className="text-sm text-primary underline underline-offset-4">
                {shop.name[locale]}
              </Link>
            </Reveal>
          ))}
        </ul>
      </section>
    </div>
  );
}

function ProductCard({ it, qty, setQty, locale, m }: { it: MartItem; qty: number; setQty: (v: number) => void; locale: Locale; m: Dictionary["mart"] }) {
  const Icon = categoryIcon[it.category];
  const saving = it.mrp && it.mrp > it.price ? it.mrp - it.price : 0;
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative flex aspect-[4/3] items-center justify-center bg-gradient-to-br from-secondary to-sky-50">
        {it.images[0] ? (
          // eslint-disable-next-line @next/next/no-img-element -- remote product images on static hosting
          <img src={it.images[0]} alt={it.name[locale]} loading="lazy" className="size-full object-cover" />
        ) : (
          <Icon aria-hidden="true" className="size-16 text-primary/40 transition group-hover:scale-110" />
        )}
        <div className="absolute top-2 left-2 flex flex-wrap gap-1">
          {it.isSample ? <Badge variant="demo">{m.sample}</Badge> : null}
          {it.rxRequired ? <Badge variant="warning">{m.rx}</Badge> : null}
        </div>
        {saving ? (
          <span className="absolute top-2 right-2 rounded-full bg-rose-600 px-2 py-0.5 text-xs font-bold text-white">{fill(m.save, { n: formatNumber(saving, locale) })}</span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{m.categories[it.category]}</p>
        <h3 className="leading-snug font-semibold">{it.name[locale]}</h3>
        {it.description[locale] ? <p className="text-sm text-muted-foreground">{it.description[locale]}</p> : null}
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <p>
            <span className="text-xl font-bold text-primary">{formatTaka(it.price, null, locale)}</span>
            {it.mrp && it.mrp > it.price ? <span className="ml-2 text-sm text-muted-foreground line-through">{formatTaka(it.mrp, null, locale)}</span> : null}
          </p>
          {qty === 0 ? (
            <Button size="sm" onClick={() => setQty(1)}>
              <Plus aria-hidden="true" />
              {m.add}
            </Button>
          ) : (
            <div className="flex items-center gap-1" role="group" aria-label={fill(m.inCart, { n: qty })}>
              <Button size="icon-sm" variant="outline" aria-label="−" onClick={() => setQty(qty - 1)}>
                <Minus aria-hidden="true" />
              </Button>
              <span className="w-7 text-center font-semibold">{formatNumber(qty, locale)}</span>
              <Button size="icon-sm" variant="outline" aria-label="+" onClick={() => setQty(qty + 1)}>
                <Plus aria-hidden="true" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

