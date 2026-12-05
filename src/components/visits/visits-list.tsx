"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Notice } from "@/components/site/notice";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { shopHref } from "@/lib/links";
import { areaLabel, findDistrict, placeName } from "@/lib/locations";
import { useAsync } from "@/lib/use-async";
import { VisitCard } from "./visit-card";

/** Network-wide list of upcoming doctor visits, filterable by district. */
export function VisitsList({ locale, t, builtSlugs }: { locale: Locale; t: Pick<Dictionary, "visits" | "shop" | "common">; builtSlugs: string[] }) {
  const [district, setDistrict] = useState("");
  const built = useMemo(() => new Set(builtSlugs), [builtSlugs]);
  const { data, error, loading, retry } = useAsync(async () => {
    const { fetchAllUpcomingVisits } = await import("@/lib/data/client");
    return fetchAllUpcomingVisits();
  });

  if (loading) return <p role="status" className="text-muted-foreground">{t.common.loading}</p>;
  if (error)
    return (
      <Notice variant="warning">
        <p>{t.common.error}</p>
        <Button size="sm" variant="outline" onClick={retry}>
          {t.common.retry}
        </Button>
      </Notice>
    );
  if (!data?.length) return <p className="text-muted-foreground">{t.visits.empty}</p>;

  const districts = [...new Set(data.map((d) => d.shop.district))].filter(Boolean);
  const shown = data.filter((d) => !district || d.shop.district === district);

  return (
    <div className="space-y-6">
      {districts.length > 1 ? (
        <div className="max-w-xs space-y-2">
          <Label htmlFor="v-district">{t.visits.filterDistrict}</Label>
          <NativeSelect id="v-district" value={district} onChange={(e) => setDistrict(e.target.value)}>
            <option value="">—</option>
            {districts.map((k) => (
              <option key={k} value={k}>
                {placeName(findDistrict(k)?.district, locale) || k}
              </option>
            ))}
          </NativeSelect>
        </div>
      ) : null}
      <ul className="grid gap-4 md:grid-cols-2">
        {shown.map(({ shop, visit }) => (
          <li key={`${shop.id}-${visit.id}`}>
            <VisitCard
              visit={visit}
              locale={locale}
              s={t.shop}
              heading={
                <p className="flex flex-wrap items-center gap-1.5 text-sm">
                  <MapPin aria-hidden="true" className="size-4 text-muted-foreground" />
                  <Link href={shopHref(locale, shop.slug, built)} className="font-semibold text-primary hover:underline">
                    {shop.name[locale]}
                  </Link>
                  <span className="text-muted-foreground">· {areaLabel(shop.district, shop.upazila, locale)}</span>
                </p>
              }
            >
              <Link href={shopHref(locale, shop.slug, built)} className="text-sm font-medium text-primary underline underline-offset-4">
                {t.shop.requestAppointment}
              </Link>
            </VisitCard>
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">{t.shop.doctorDisclaimer}</p>
    </div>
  );
}
