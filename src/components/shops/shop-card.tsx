import Link from "next/link";
import { BadgeCheck, MapPin, Navigation, Phone, Stethoscope } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { ServiceList } from "@/components/site/service-icon";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Shop } from "@/lib/data/types";
import { formatDate, formatNumber } from "@/lib/format";
import { directionsLink, telLink } from "@/lib/links";
import { areaLabel } from "@/lib/locations";
import { fill } from "@/lib/utils";
import { TrackedAnchor } from "./shop-tracking";

export type ShopCardStrings = Pick<Dictionary, "common" | "finder">;

/** One search result: name, badges, area, services, next doctor visit, call + directions. */
export function ShopCard({
  shop,
  locale,
  t,
  link,
  distanceKm,
  now,
}: {
  shop: Shop;
  locale: Locale;
  t: ShopCardStrings;
  link: string;
  distanceKm?: number | null;
  /** Page-view time (ms), so past visits are not shown as upcoming. */
  now: number;
}) {
  const upcomingVisit = shop.nextDoctorVisit && shop.nextDoctorVisit >= now - 86_400_000 ? shop.nextDoctorVisit : null;
  return (
    <article className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-lg leading-snug font-semibold">
          <Link href={link} className="hover:text-primary hover:underline">
            {shop.name[locale]}
          </Link>
        </h3>
        <div className="flex gap-1.5">
          {shop.isDemo ? <Badge variant="demo">{t.common.demo}</Badge> : null}
          {shop.verified ? (
            <Badge variant="verified">
              <BadgeCheck aria-hidden="true" />
              {t.common.verified}
            </Badge>
          ) : null}
        </div>
      </div>
      <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <MapPin aria-hidden="true" className="size-4 shrink-0" />
        {areaLabel(shop.district, shop.upazila, locale) || shop.address[locale]}
        {distanceKm != null ? (
          <span className="ml-1">· {fill(t.common.kmAway, { km: formatNumber(Math.round(distanceKm * 10) / 10, locale) })}</span>
        ) : null}
      </p>
      <ServiceList list={shop.services} locale={locale} compact />
      {upcomingVisit ? (
        <p className="flex items-center gap-1.5 text-sm font-medium text-primary">
          <Stethoscope aria-hidden="true" className="size-4" />
          {fill(t.finder.nextVisit, { date: formatDate(upcomingVisit, locale) })}
        </p>
      ) : null}
      <div className="mt-auto flex flex-wrap gap-2 pt-1">
        {shop.phone ? (
          <TrackedAnchor shopId={shop.id} stat="calls" href={telLink(shop.phone)} className={buttonVariants({ size: "sm" })}>
            <Phone aria-hidden="true" />
            {t.common.call}
          </TrackedAnchor>
        ) : null}
        {shop.lat != null && shop.lng != null ? (
          <TrackedAnchor
            shopId={shop.id}
            stat="directions"
            href={directionsLink(shop.lat, shop.lng)}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ size: "sm", variant: "outline" })}
          >
            <Navigation aria-hidden="true" />
            {t.common.directions}
          </TrackedAnchor>
        ) : null}
        <Link href={link} className={buttonVariants({ size: "sm", variant: "ghost" })}>
          {t.common.viewShop}
        </Link>
      </div>
    </article>
  );
}
