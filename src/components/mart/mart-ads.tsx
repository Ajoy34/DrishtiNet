"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, FileText, Lightbulb, MapPin, Megaphone, MessagesSquare, Store, Tag, Tent } from "lucide-react";
import { facts } from "@/content/facts";
import { martAds, martAdStrings as s, martTips, type MartAd } from "@/content/mart-ads";
import { href, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

const icons: Record<MartAd["icon"], typeof Tent> = { tent: Tent, map: MapPin, chat: MessagesSquare, rx: FileText, tag: Tag, store: Store };

const link = (locale: Locale, path: string) => {
  const [base, rest = ""] = path.split(/(?=[?#])/);
  return `${href(locale, base.replace(/\/$/, ""))}/${rest}`;
};

/** Auto-rotating banner strip at the top of DrishtiMart. Pauses on hover/focus and for reduced motion. */
export function MartBanners({ locale }: { locale: Locale }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = martAds.length;

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setI((x) => (x + 1) % n), 5500);
    return () => clearInterval(id);
  }, [paused, n]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label={s.region[locale]}
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="overflow-hidden rounded-3xl shadow-lg">
        <ul className="flex transition-transform duration-700 ease-out motion-reduce:transition-none" style={{ transform: `translateX(-${i * 100}%)` }}>
          {martAds.map((ad, k) => {
            const Icon = icons[ad.icon];
            return (
              <li
                key={ad.id}
                aria-roledescription="slide"
                aria-hidden={k !== i}
                className={cn("relative w-full shrink-0 overflow-hidden bg-gradient-to-br", ad.tone)}
              >
                <Icon aria-hidden="true" className="pointer-events-none absolute -right-6 -bottom-8 size-48 opacity-15 md:right-8 md:size-56" />
                <div className="relative flex min-h-52 flex-col justify-center gap-3 p-6 md:min-h-56 md:p-10 md:pr-72">
                  <span className="w-fit rounded-full bg-white/25 px-3 py-1 text-xs font-bold tracking-wide uppercase backdrop-blur">
                    {ad.sponsored ? s.sponsored[locale] : ad.tag[locale]}
                  </span>
                  <h2 className="text-2xl leading-tight font-bold md:text-3xl">{ad.title[locale]}</h2>
                  <p className="max-w-xl opacity-90">{ad.body[locale]}</p>
                  <Link
                    href={link(locale, ad.path)}
                    tabIndex={k === i ? 0 : -1}
                    className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-full bg-white px-5 py-2.5 font-semibold text-gray-900 shadow transition hover:gap-2.5"
                  >
                    {ad.cta[locale]}
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="mt-3 flex items-center justify-center gap-3">
        <button type="button" onClick={() => setI((i - 1 + n) % n)} aria-label={s.prev[locale]} className="rounded-full border bg-card p-2 hover:bg-accent">
          <ChevronLeft aria-hidden="true" className="size-4" />
        </button>
        {martAds.map((ad, k) => (
          <button
            key={ad.id}
            type="button"
            onClick={() => setI(k)}
            aria-label={`${s.goTo[locale]} ${k + 1}: ${ad.title[locale]}`}
            aria-current={k === i}
            className={cn("h-2.5 rounded-full transition-all", k === i ? "w-7 bg-primary" : "w-2.5 bg-primary/25 hover:bg-primary/50")}
          />
        ))}
        <button type="button" onClick={() => setI((i + 1) % n)} aria-label={s.next[locale]} className="rounded-full border bg-card p-2 hover:bg-accent">
          <ChevronRight aria-hidden="true" className="size-4" />
        </button>
      </div>
    </section>
  );
}

const bnDigits = (t: string) => t.replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

/** Buying tips, a sourced fact and an "advertise here" slot, shown under the products. */
export function MartInfo({ locale }: { locale: Locale }) {
  const fact = facts[1];
  const value = `${fact.value}${fact.suffix?.[locale] ?? ""}`;
  return (
    <section aria-labelledby="mart-tips" className="space-y-4">
      <h2 id="mart-tips" className="flex items-center gap-2 text-2xl font-bold text-primary">
        <Lightbulb aria-hidden="true" className="size-6 text-cta" />
        {s.tipsTitle[locale]}
      </h2>
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <ul className="grid gap-3 sm:grid-cols-2">
          {martTips.map((tip) => (
            <li key={tip.title.en} className="rounded-2xl border bg-card p-4 shadow-sm">
              <p className="font-semibold">{tip.title[locale]}</p>
              <p className="mt-1 text-sm text-muted-foreground">{tip.body[locale]}</p>
            </li>
          ))}
        </ul>
        <div className="grid gap-3">
          <div className="rounded-2xl bg-primary p-5 text-primary-foreground shadow-sm">
            <p className="text-sm font-semibold opacity-80">{s.factLead[locale]}</p>
            <p className="mt-1 text-3xl font-bold">{locale === "bn" ? bnDigits(value) : value}</p>
            <p className="mt-1">{fact.label[locale]}</p>
            <a href={fact.source.url} target="_blank" rel="noopener noreferrer" className="mt-2 block text-xs underline opacity-75" lang="en">
              {fact.source.name}
            </a>
          </div>
          <div className="rounded-2xl border-2 border-dashed border-cta bg-cta/10 p-5">
            <p className="flex items-center gap-2 font-bold">
              <Megaphone aria-hidden="true" className="size-5" />
              {s.advertiseTitle[locale]}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{s.advertiseBody[locale]}</p>
            <Link href={`${href(locale, "/contact")}/`} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
              {s.advertiseCta[locale]}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
