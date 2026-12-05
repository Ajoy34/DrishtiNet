import Link from "next/link";
import { ArrowLeft, BadgeCheck, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { JsonLd } from "@/components/site/json-ld";
import { Notice } from "@/components/site/notice";
import { ServiceList, serviceName } from "@/components/site/service-icon";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Shop } from "@/lib/data/types";
import { formatTaka } from "@/lib/format";
import { dayKeys } from "@/lib/hours";
import { formatBdMobile } from "@/lib/phone";
import { directionsLink, osmLink, telLink, whatsappLink } from "@/lib/links";
import { areaLabel } from "@/lib/locations";
import { ShopLocationMap } from "./shop-location-map";
import { TrackedAnchor, TrackView } from "./shop-tracking";
import { ShopVisits } from "./shop-visits";

export type ShopProfileStrings = Pick<Dictionary, "shop" | "common" | "days" | "forms">;

/** Optician / LocalBusiness structured data for search engines. */
function shopJsonLd(shop: Shop, locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "Optician",
    name: shop.name[locale],
    address: { "@type": "PostalAddress", streetAddress: shop.address[locale], addressCountry: "BD" },
    telephone: shop.phone ?? undefined,
    geo: shop.lat != null ? { "@type": "GeoCoordinates", latitude: shop.lat, longitude: shop.lng } : undefined,
    image: shop.photos[0],
    openingHoursSpecification: dayKeys.flatMap((d) => {
      const h = shop.hours[d];
      const names = { sat: "Saturday", sun: "Sunday", mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday" };
      return h ? [{ "@type": "OpeningHoursSpecification", dayOfWeek: names[d], opens: h.open, closes: h.close }] : [];
    }),
  };
}

/** Full shop page body. Works at build time (static page) and in the browser (newer shops). */
export function ShopProfile({ shop, locale, t }: { shop: Shop; locale: Locale; t: ShopProfileStrings }) {
  const s = t.shop;
  const hasHours = Object.keys(shop.hours).length > 0;
  const prices = shop.services.flatMap((key) => {
    const r = shop.priceRanges[key];
    return r && typeof r.min === "number" ? [{ key, r }] : [];
  });

  return (
    <article>
      {!shop.isDemo ? <JsonLd data={shopJsonLd(shop, locale)} /> : null}
      <TrackView shopId={shop.id} />
      <div className="border-b bg-gradient-to-b from-secondary to-background">
        <div className="mx-auto max-w-6xl space-y-4 px-4 py-8 md:py-12">
          <Link href={href(locale, "/find-a-shop")} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft aria-hidden="true" className="size-4" />
            {s.backToFinder}
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-bold text-primary md:text-4xl">{shop.name[locale]}</h1>
            {shop.isDemo ? <Badge variant="demo">{t.common.demo}</Badge> : null}
            {shop.verified ? (
              <Badge variant="verified" title={s.verifiedExplainer}>
                <BadgeCheck aria-hidden="true" />
                {t.common.verified}
              </Badge>
            ) : null}
          </div>
          <p className="flex items-center gap-1.5 text-muted-foreground">
            <MapPin aria-hidden="true" className="size-4" />
            {areaLabel(shop.district, shop.upazila, locale)}
          </p>
          <div className="flex flex-wrap gap-2">
            {shop.phone ? (
              <TrackedAnchor shopId={shop.id} stat="calls" href={telLink(shop.phone)} className={buttonVariants()}>
                <Phone aria-hidden="true" />
                {t.common.call} {formatBdMobile(shop.phone)}
              </TrackedAnchor>
            ) : null}
            {shop.whatsapp ? (
              <TrackedAnchor shopId={shop.id} stat="calls" href={whatsappLink(shop.whatsapp)} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline" })}>
                <MessageCircle aria-hidden="true" />
                {t.common.whatsapp}
              </TrackedAnchor>
            ) : null}
            {shop.lat != null && shop.lng != null ? (
              <TrackedAnchor shopId={shop.id} stat="directions" href={directionsLink(shop.lat, shop.lng)} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline" })}>
                <Navigation aria-hidden="true" />
                {t.common.directions}
              </TrackedAnchor>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-10">
          {shop.isDemo ? <Notice variant="placeholder">{s.demoNotice}</Notice> : null}

          {shop.photos.length ? (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {shop.photos.slice(0, 6).map((src, i) => (
                <li key={src}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- remote Storage URLs, no optimiser on static hosting */}
                  <img src={src} alt={`${shop.name[locale]} (${i + 1})`} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-lg border object-cover" />
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex aspect-[3/1] items-center justify-center rounded-xl border border-dashed bg-muted text-sm text-muted-foreground">
              {t.common.photoPlaceholder}
            </div>
          )}

          {shop.description ? (
            <section>
              <h2 className="mb-3 text-xl font-bold text-primary">{s.about}</h2>
              <p className="whitespace-pre-line">{shop.description}</p>
            </section>
          ) : null}

          <section>
            <h2 className="mb-3 text-xl font-bold text-primary">{s.services}</h2>
            <ServiceList list={shop.services} locale={locale} />
            {prices.length ? (
              <div className="mt-5">
                <h3 className="mb-2 font-semibold">{s.prices}</h3>
                <dl className="divide-y rounded-lg border">
                  {prices.map(({ key, r }) => (
                    <div key={key} className="flex justify-between gap-4 px-4 py-2 text-sm">
                      <dt>{serviceName(key, locale)}</dt>
                      <dd className="font-medium">{formatTaka(r.min, r.max, locale)}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-2 text-xs text-muted-foreground">{s.priceNote}</p>
              </div>
            ) : null}
          </section>

          <section aria-labelledby="visits-heading">
            <h2 id="visits-heading" className="mb-3 text-xl font-bold text-primary">
              {s.visits}
            </h2>
            <ShopVisits shopId={shop.id} locale={locale} t={{ shop: t.shop, forms: t.forms, common: t.common }} />
          </section>
        </div>

        <aside className="space-y-8">
          <section>
            <h2 className="mb-3 text-xl font-bold text-primary">{s.address}</h2>
            <address className="not-italic">{shop.address[locale]}</address>
            {shop.lat != null && shop.lng != null ? (
              <div className="mt-4 space-y-2">
                <ShopLocationMap point={{ id: shop.id, lat: shop.lat, lng: shop.lng, title: shop.name[locale] }} label={s.location} />
                <a href={osmLink(shop.lat, shop.lng)} target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline underline-offset-4">
                  {s.openInMaps}
                </a>
              </div>
            ) : null}
          </section>
          <section>
            <h2 className="mb-3 text-xl font-bold text-primary">{s.hours}</h2>
            {hasHours ? (
              <dl className="divide-y rounded-lg border text-sm">
                {dayKeys.map((d) => {
                  const h = shop.hours[d];
                  return (
                    <div key={d} className="flex justify-between gap-4 px-4 py-2">
                      <dt>{t.days[d]}</dt>
                      <dd className={h ? "font-medium" : "text-muted-foreground"}>{h ? `${h.open}–${h.close}` : t.days.closed}</dd>
                    </div>
                  );
                })}
              </dl>
            ) : (
              <p className="text-sm text-muted-foreground">{s.hoursUnknown}</p>
            )}
          </section>
        </aside>
      </div>
    </article>
  );
}
