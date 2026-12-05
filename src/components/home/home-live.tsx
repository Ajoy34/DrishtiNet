"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { CampCard } from "@/components/camps/camp-card";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { formatNumber } from "@/lib/format";
import { useAsync } from "@/lib/use-async";

async function loadLive() {
  const { fetchApprovedShops, fetchCamps } = await import("@/lib/data/client");
  const [shops, camps] = await Promise.all([fetchApprovedShops().catch(() => []), fetchCamps().catch(() => [])]);
  const real = shops.filter((s) => !s.isDemo); // demo shops never count towards public numbers
  const startOfToday = new Date().setHours(0, 0, 0, 0);
  return {
    shops: real.length,
    districts: new Set(real.map((s) => s.district).filter(Boolean)).size,
    campsHeld: camps.filter((c) => !c.isDemo && c.status !== "cancelled" && (c.status === "closed" || c.date < startOfToday)).length,
    nextCamp: camps.filter((c) => c.status === "upcoming" && c.date >= startOfToday).sort((a, b) => a.date - b.date)[0] ?? null,
  };
}

/** Stats strip: real counts from the database, and nothing at all when a number is zero. */
export function HomeStats({ locale, t }: { locale: Locale; t: Dictionary["home"] }) {
  const { data } = useAsync(loadLive);
  if (!data) return null;
  const tiles = [
    { label: t.statShops, value: data.shops },
    { label: t.statDistricts, value: data.districts },
    { label: t.statCamps, value: data.campsHeld },
  ].filter((x) => x.value > 0);
  if (!tiles.length) return null;
  return (
    <section aria-label={t.statsLabel} className="border-y bg-primary text-primary-foreground">
      <dl className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:grid-cols-3">
        {tiles.map((x) => (
          <div key={x.label} className="text-center">
            <dd className="text-4xl font-bold">{formatNumber(x.value, locale)}</dd>
            <dt className="mt-1 text-primary-foreground/85">{x.label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function NextCamp({ locale, t }: { locale: Locale; t: Pick<Dictionary, "home" | "camps" | "common"> }) {
  const { data } = useAsync(loadLive);
  if (!data?.nextCamp) return null;
  return (
    <section aria-labelledby="next-camp">
      <h2 id="next-camp" className="mb-4 text-2xl font-bold text-primary">
        {t.home.nextCamp}
      </h2>
      <CampCard camp={data.nextCamp} locale={locale} t={t}>
        <Link href={href(locale, "/eye-camps")} className={buttonVariants({ variant: "cta", size: "sm" })}>
          {t.camps.register}
        </Link>
      </CampCard>
    </section>
  );
}
