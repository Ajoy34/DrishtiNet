"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { TreatmentKey } from "@/config/catalog";
import type { Locale } from "@/i18n/config";
import { shopHref } from "@/lib/links";
import { areaLabel } from "@/lib/locations";
import { useAsync } from "@/lib/use-async";

/** Partner shops/clinics whose `treatments` include this one (live from Firestore). */
export function WhereAvailable({
  treatment,
  locale,
  labels,
  builtSlugs,
}: {
  treatment: TreatmentKey;
  locale: Locale;
  labels: { loading: string; noneYet: string; error: string };
  builtSlugs: string[];
}) {
  const built = useMemo(() => new Set(builtSlugs), [builtSlugs]);
  const { data, error, loading } = useAsync(async () => {
    const { fetchApprovedShops } = await import("@/lib/data/client");
    return (await fetchApprovedShops()).filter((s) => s.treatments.includes(treatment));
  }, [treatment]);

  if (loading) return <p className="text-sm text-muted-foreground">{labels.loading}</p>;
  if (error) return <p className="text-sm text-muted-foreground">{labels.error}</p>;
  if (!data?.length) return <p className="text-sm text-muted-foreground">{labels.noneYet}</p>;
  return (
    <ul className="space-y-1 text-sm">
      {data.map((shop) => (
        <li key={shop.id}>
          <Link href={shopHref(locale, shop.slug, built)} className="font-medium text-primary hover:underline">
            {shop.name[locale]}
          </Link>
          <span className="text-muted-foreground"> · {areaLabel(shop.district, shop.upazila, locale)}</span>
        </li>
      ))}
    </ul>
  );
}
