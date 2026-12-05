"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { distanceBetween } from "geofire-common";
import { Crosshair, List, Map as MapIcon, SlidersHorizontal, X } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { Label } from "@/components/ui/label";
import { Notice } from "@/components/site/notice";
import { services, type ServiceKey } from "@/config/catalog";
import { href, type Locale } from "@/i18n/config";
import { formatNumber } from "@/lib/format";
import { isOpenNow } from "@/lib/hours";
import { shopHref } from "@/lib/links";
import { areaLabel, divisions, findDistrict, placeName } from "@/lib/locations";
import { useAsync } from "@/lib/use-async";
import { fill } from "@/lib/utils";
import { ShopCard, type ShopCardStrings } from "./shop-card";

const ShopMap = dynamic(() => import("./shop-map"), {
  ssr: false,
  loading: () => <div className="h-[420px] animate-pulse rounded-xl border bg-muted" />,
});

const WEEK = 7 * 86_400_000;
type Filters = { division: string; district: string; upazila: string; services: ServiceKey[]; doctor: boolean; open: boolean };
const noFilters: Filters = { division: "", district: "", upazila: "", services: [], doctor: false, open: false };

function filtersFromUrl(params: URLSearchParams): Filters {
  const district = params.get("district") ?? "";
  const division = params.get("division") ?? findDistrict(district)?.division.key ?? "";
  const wanted = (params.get("service") ?? "").split(",");
  return {
    division,
    district,
    upazila: params.get("upazila") ?? "",
    services: services.map((s) => s.key).filter((k) => wanted.includes(k)),
    doctor: params.get("doctor") === "1",
    open: params.get("open") === "1",
  };
}

function filtersToQuery(f: Filters): string {
  const p = new URLSearchParams();
  if (f.division) p.set("division", f.division);
  if (f.district) p.set("district", f.district);
  if (f.upazila) p.set("upazila", f.upazila);
  if (f.services.length) p.set("service", f.services.join(","));
  if (f.doctor) p.set("doctor", "1");
  if (f.open) p.set("open", "1");
  const q = p.toString();
  return q ? `?${q}` : "";
}

export function ShopFinder({ locale, t, builtSlugs }: { locale: Locale; t: ShopCardStrings; builtSlugs: string[] }) {
  const params = useSearchParams();
  const [filters, setFilters] = useState<Filters>(() => filtersFromUrl(new URLSearchParams(params.toString())));
  const [view, setView] = useState<"list" | "map">("list");
  const [showFilters, setShowFilters] = useState(false);
  const [you, setYou] = useState<[number, number] | null>(null);
  const [geo, setGeo] = useState<"idle" | "locating" | "denied" | "unavailable">("idle");
  const [desktop, setDesktop] = useState(false);
  const [now] = useState(Date.now);
  const built = useMemo(() => new Set(builtSlugs), [builtSlugs]);

  // Leaflet cannot size itself inside a hidden box, so the map mounts only when visible.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const f = t.finder;

  const { data: shops, error, loading, retry } = useAsync(async () => {
    const { fetchApprovedShops } = await import("@/lib/data/client");
    return fetchApprovedShops();
  });

  // Keep the URL shareable without adding history entries.
  useEffect(() => {
    window.history.replaceState(null, "", `${window.location.pathname}${filtersToQuery(filters)}`);
  }, [filters]);

  const division = divisions.find((d) => d.key === filters.division);
  const upazilas = findDistrict(filters.district)?.district.upazilas ?? [];

  const results = useMemo(() => {
    const list = (shops ?? []).filter(
      (s) =>
        (!filters.division || s.division === filters.division) &&
        (!filters.district || s.district === filters.district) &&
        (!filters.upazila || s.upazila === filters.upazila) &&
        filters.services.every((k) => s.services.includes(k)) &&
        (!filters.doctor || (s.nextDoctorVisit != null && s.nextDoctorVisit >= now - 86_400_000 && s.nextDoctorVisit <= now + WEEK)) &&
        (!filters.open || isOpenNow(s.hours) === true),
    );
    const withDistance = list.map((shop) => ({
      shop,
      km: you && shop.lat != null && shop.lng != null ? distanceBetween(you, [shop.lat, shop.lng]) : null,
    }));
    if (you) withDistance.sort((a, b) => (a.km ?? Infinity) - (b.km ?? Infinity));
    else withDistance.sort((a, b) => Number(b.shop.verified) - Number(a.shop.verified) || a.shop.name[locale].localeCompare(b.shop.name[locale]));
    return withDistance;
  }, [shops, filters, you, locale, now]);

  const points = results.flatMap(({ shop }) =>
    shop.lat != null && shop.lng != null
      ? [{ id: shop.id, lat: shop.lat, lng: shop.lng, title: shop.name[locale], subtitle: areaLabel(shop.district, shop.upazila, locale), href: shopHref(locale, shop.slug, built) }]
      : [],
  );

  function locate() {
    if (!("geolocation" in navigator)) return setGeo("unavailable");
    setGeo("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setYou([pos.coords.latitude, pos.coords.longitude]);
        setGeo("idle");
      },
      (err) => setGeo(err.code === err.PERMISSION_DENIED ? "denied" : "unavailable"),
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 },
    );
  }

  const toggleService = (key: ServiceKey) =>
    setFilters((x) => ({ ...x, services: x.services.includes(key) ? x.services.filter((k) => k !== key) : [...x.services, key] }));
  const active = filters.division || filters.services.length || filters.doctor || filters.open;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" onClick={locate} disabled={geo === "locating"}>
          <Crosshair aria-hidden="true" />
          {geo === "locating" ? f.locating : f.useLocation}
        </Button>
        <Button variant="outline" className="lg:hidden" aria-expanded={showFilters} aria-controls="shop-filters" onClick={() => setShowFilters((v) => !v)}>
          <SlidersHorizontal aria-hidden="true" />
          {showFilters ? f.hideFilters : f.showFilters}
        </Button>
        <div className="ml-auto flex rounded-lg border p-0.5 lg:hidden" role="group">
          <Button size="sm" variant={view === "list" ? "default" : "ghost"} aria-pressed={view === "list"} onClick={() => setView("list")}>
            <List aria-hidden="true" />
            {f.showList}
          </Button>
          <Button size="sm" variant={view === "map" ? "default" : "ghost"} aria-pressed={view === "map"} onClick={() => setView("map")}>
            <MapIcon aria-hidden="true" />
            {f.showMap}
          </Button>
        </div>
      </div>
      {geo === "denied" || geo === "unavailable" ? (
        <p role="status" className="text-sm text-muted-foreground">
          {geo === "denied" ? f.locationDenied : f.locationUnavailable}
        </p>
      ) : null}

      <section
        id="shop-filters"
        aria-label={f.filters}
        className={`${showFilters ? "grid" : "hidden"} gap-4 rounded-xl border bg-muted/50 p-4 lg:grid lg:grid-cols-[repeat(3,minmax(0,1fr))_auto]`}
      >
        <div className="space-y-2">
          <Label htmlFor="f-division">{f.division}</Label>
          <NativeSelect id="f-division" value={filters.division} onChange={(e) => setFilters((x) => ({ ...x, division: e.target.value, district: "", upazila: "" }))}>
            <option value="">{f.all}</option>
            {divisions.map((d) => (
              <option key={d.key} value={d.key}>
                {placeName(d, locale)}
              </option>
            ))}
          </NativeSelect>
        </div>
        <div className="space-y-2">
          <Label htmlFor="f-district">{f.district}</Label>
          <NativeSelect id="f-district" value={filters.district} disabled={!division} onChange={(e) => setFilters((x) => ({ ...x, district: e.target.value, upazila: "" }))}>
            <option value="">{f.all}</option>
            {division?.districts.map((d) => (
              <option key={d.key} value={d.key}>
                {placeName(d, locale)}
              </option>
            ))}
          </NativeSelect>
        </div>
        <div className="space-y-2">
          <Label htmlFor="f-upazila">{f.upazila}</Label>
          <NativeSelect id="f-upazila" value={filters.upazila} disabled={upazilas.length === 0} onChange={(e) => setFilters((x) => ({ ...x, upazila: e.target.value }))}>
            <option value="">{f.all}</option>
            {upazilas.map((u) => (
              <option key={u.key} value={u.key}>
                {placeName(u, locale)}
              </option>
            ))}
          </NativeSelect>
        </div>
        <div className="flex items-end">
          {active ? (
            <Button variant="ghost" onClick={() => setFilters(noFilters)}>
              <X aria-hidden="true" />
              {f.clear}
            </Button>
          ) : null}
        </div>
        <fieldset className="lg:col-span-4">
          <legend className="mb-2 text-sm font-medium">{f.services}</legend>
          <div className="flex flex-wrap gap-2">
            {services.map((s) => (
              <label key={s.key} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border bg-background px-3 has-checked:border-primary has-checked:bg-secondary">
                <input type="checkbox" className="size-4 accent-[var(--primary)]" checked={filters.services.includes(s.key)} onChange={() => toggleService(s.key)} />
                {locale === "bn" ? s.nameBn : s.nameEn}
              </label>
            ))}
            <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border bg-background px-3 has-checked:border-primary has-checked:bg-secondary">
              <input type="checkbox" className="size-4 accent-[var(--primary)]" checked={filters.doctor} onChange={(e) => setFilters((x) => ({ ...x, doctor: e.target.checked }))} />
              {f.doctorThisWeek}
            </label>
            <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border bg-background px-3 has-checked:border-primary has-checked:bg-secondary">
              <input type="checkbox" className="size-4 accent-[var(--primary)]" checked={filters.open} onChange={(e) => setFilters((x) => ({ ...x, open: e.target.checked }))} />
              {f.openNow}
            </label>
          </div>
        </fieldset>
      </section>

      {error ? (
        <Notice variant="warning">
          <p>{t.common.error}</p>
          <Button size="sm" variant="outline" onClick={retry}>
            {t.common.retry}
          </Button>
        </Notice>
      ) : loading ? (
        <p role="status" className="text-muted-foreground">
          {t.finder.loadingMap}
        </p>
      ) : shops && shops.length === 0 ? (
        <Notice variant="info">
          <p>{f.noShopsYet}</p>
          <Link href={href(locale, "/partner")} className={buttonVariants({ variant: "cta", size: "sm" })}>
            {t.common.learnMore}
          </Link>
        </Notice>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className={`${view === "map" ? "hidden" : "block"} space-y-4 lg:block`}>
            <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
              {fill(f.results, { count: formatNumber(results.length, locale) })}
              {you ? ` · ${f.nearest}` : ""}
            </p>
            {results.length === 0 ? <p>{f.noMatch}</p> : null}
            <ul className="space-y-4">
              {results.map(({ shop, km }) => (
                <li key={shop.id}>
                  <ShopCard shop={shop} locale={locale} t={t} link={shopHref(locale, shop.slug, built)} distanceKm={km} now={now} />
                </li>
              ))}
            </ul>
          </div>
          <div className={`${view === "list" ? "hidden" : "block"} lg:sticky lg:top-20 lg:block lg:self-start`}>
            {desktop || view === "map" ? (
              <ShopMap points={points} you={you} label={f.mapLabel} className="h-[70vh] lg:h-[calc(100vh-7rem)]" />
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
