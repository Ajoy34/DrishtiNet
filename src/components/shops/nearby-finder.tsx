"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { distanceBetween } from "geofire-common";
import { BadgeCheck, Crosshair, Navigation, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Notice } from "@/components/site/notice";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Shop } from "@/lib/data/types";
import { formatDate, formatNumber } from "@/lib/format";
import { directionsLink, shopHref, telLink } from "@/lib/links";
import { areaLabel } from "@/lib/locations";
import type { OsmPlace, PlaceKind } from "@/lib/osm";
import { fill } from "@/lib/utils";
import type { PointKind } from "./shop-map";

const ShopMap = dynamic(() => import("./shop-map"), {
  ssr: false,
  loading: () => <div className="h-[420px] animate-pulse rounded-xl border bg-muted" />,
});

const DHAKA: [number, number] = [23.7808, 90.4093];
const RADII = [2, 5, 10, 25];
const KINDS: PointKind[] = ["partner", "shop", "hospital", "clinic", "doctor"];
const KIND_DOT: Record<PointKind, string> = {
  partner: "bg-primary",
  shop: "bg-sky-600",
  hospital: "bg-rose-600",
  clinic: "bg-emerald-600",
  doctor: "bg-violet-600",
};
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type Row = { id: string; kind: PointKind; name: string; lat: number; lng: number; km: number; phone: string | null; address: string | null; link?: string };
type Snapshot = { updated: string | null; places: [string, PlaceKind, string, string | null, number, number, string | null, string | null][] };

export type NearbyStrings = Pick<Dictionary, "nearby" | "common" | "finder">;

/** Every eye-care place around the visitor (OpenStreetMap snapshot) plus DrishtiNet partners. */
export function NearbyFinder({ locale, t, builtSlugs }: { locale: Locale; t: NearbyStrings; builtSlugs: string[] }) {
  const n = t.nearby;
  const built = useMemo(() => new Set(builtSlugs), [builtSlugs]);
  const [center, setCenter] = useState<[number, number]>(DHAKA);
  const [usingYou, setUsingYou] = useState(false);
  const [geo, setGeo] = useState<"idle" | "locating" | "denied">("idle");
  const [radius, setRadius] = useState(5);
  const [show, setShow] = useState<Record<PointKind, boolean>>({ partner: true, shop: true, hospital: true, clinic: true, doctor: true });
  const [limit, setLimit] = useState(30);
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [live, setLive] = useState<OsmPlace[] | null>(null);
  const [partners, setPartners] = useState<Shop[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  function locate() {
    if (!("geolocation" in navigator)) return setGeo("denied");
    setGeo("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCenter([pos.coords.latitude, pos.coords.longitude]);
        setUsingYou(true);
        setGeo("idle");
      },
      () => setGeo("denied"),
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 },
    );
  }

  // Ask for the location once when the page opens in this mode (the browser shows its own prompt).
  useEffect(() => {
    const id = setTimeout(locate, 0);
    return () => clearTimeout(id);
  }, []);

  // The country-wide snapshot (one small file) and the partner shops, loaded once.
  useEffect(() => {
    let active = true;
    Promise.all([
      fetch(`${basePath}/data/eyecare-bd.json`).then((r) => (r.ok ? (r.json() as Promise<Snapshot>) : null)).catch(() => null),
      import("@/lib/data/client").then((m) => m.fetchApprovedShops()).catch(() => [] as Shop[]),
    ]).then(([snap, shops]) => {
      if (!active) return;
      setSnapshot(snap);
      setPartners(shops);
      setState(snap?.places.length ? "ready" : "loading");
    });
    return () => {
      active = false;
    };
  }, []);

  // No snapshot yet (first deploy): ask OpenStreetMap live for this area.
  useEffect(() => {
    if (!snapshot || snapshot.places.length) return;
    let active = true;
    import("@/lib/osm")
      .then((m) => m.fetchNearbyEyeCare(center[0], center[1], radius))
      .then((places) => active && (setLive(places), setState("ready")))
      .catch(() => active && setState("error"));
    return () => {
      active = false;
    };
  }, [snapshot, center, radius]);

  const rows: Row[] = useMemo(() => {
    const out: Row[] = [];
    for (const s of partners) {
      if (s.lat == null || s.lng == null) continue;
      const km = distanceBetween(center, [s.lat, s.lng]);
      if (km <= radius) out.push({ id: `p-${s.id}`, kind: "partner", name: s.name[locale], lat: s.lat, lng: s.lng, km, phone: s.phone, address: areaLabel(s.district, s.upazila, locale) || s.address[locale], link: shopHref(locale, s.slug, built) });
    }
    if (snapshot?.places.length) {
      for (const [id, kind, name, nameBn, lat, lng, phone, address] of snapshot.places) {
        const km = distanceBetween(center, [lat, lng]);
        if (km <= radius) out.push({ id, kind, name: (locale === "bn" && nameBn) || name, lat, lng, km, phone, address });
      }
    } else if (live) {
      for (const p of live) if (p.km <= radius) out.push({ id: p.id, kind: p.kind, name: (locale === "bn" && p.nameBn) || p.name, lat: p.lat, lng: p.lng, km: distanceBetween(center, [p.lat, p.lng]), phone: p.phone, address: p.address });
    }
    return out.sort((a, b) => a.km - b.km);
  }, [partners, snapshot, live, center, radius, locale, built]);

  const counts = KINDS.reduce((acc, k) => ({ ...acc, [k]: rows.filter((r) => r.kind === k).length }), {} as Record<PointKind, number>);
  const visible = rows.filter((r) => show[r.kind]);
  const points = visible.slice(0, 400).map((r) => ({ id: r.id, lat: r.lat, lng: r.lng, title: r.name, subtitle: n.kindOne[r.kind], href: r.link, kind: r.kind }));
  const num = (x: number) => formatNumber(x, locale);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" onClick={locate} disabled={geo === "locating"}>
          <Crosshair aria-hidden="true" />
          {geo === "locating" ? t.finder.locating : t.finder.useLocation}
        </Button>
        <p role="status" className="text-sm text-muted-foreground">
          {usingYou ? n.usingYou : n.usingDhaka}
        </p>
        <div className="ml-auto flex items-center gap-1 rounded-lg border p-0.5" role="group" aria-label={n.radius}>
          {RADII.map((r) => (
            <Button key={r} size="sm" variant={radius === r ? "default" : "ghost"} aria-pressed={radius === r} onClick={() => setRadius(r)}>
              {fill(n.km, { n: num(r) })}
            </Button>
          ))}
        </div>
      </div>

      {/* Counts double as filters. */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5" role="group" aria-label={n.legend}>
        {KINDS.map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={show[k]}
            onClick={() => setShow((s) => ({ ...s, [k]: !s[k] }))}
            className={`flex items-center gap-3 rounded-xl border p-3 text-left transition ${show[k] ? "bg-card shadow-sm" : "opacity-50"} ${k === "partner" ? "border-primary/40 ring-1 ring-primary/20" : ""}`}
          >
            <span className={`size-3.5 shrink-0 rounded-full ${KIND_DOT[k]}`} aria-hidden="true" />
            <span>
              <span className="block text-2xl leading-none font-bold">{state === "loading" && k !== "partner" ? "…" : num(counts[k])}</span>
              <span className="text-xs text-muted-foreground">{n.kinds[k]}</span>
            </span>
          </button>
        ))}
      </div>

      {state === "error" ? <Notice variant="warning">{n.error}</Notice> : null}
      {state === "ready" ? (
        <p className="rounded-xl bg-secondary p-3 font-medium text-secondary-foreground">
          {fill(n.summary, { km: num(radius), total: num(rows.length), partners: num(counts.partner) })}
        </p>
      ) : state === "loading" ? (
        <p role="status" className="text-muted-foreground">{n.loading}</p>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div className="order-2 space-y-3 lg:order-1">
          {state === "ready" && visible.length === 0 ? <p>{n.none}</p> : null}
          <ul className="space-y-3">
            {visible.slice(0, limit).map((r) => (
              <li key={r.id} className={`rounded-xl border bg-card p-4 shadow-sm ${r.kind === "partner" ? "border-primary/40" : ""}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="font-semibold">{r.link ? <Link href={r.link} className="hover:underline">{r.name}</Link> : r.name}</h3>
                  {r.kind === "partner" ? (
                    <Badge variant="verified">
                      <BadgeCheck aria-hidden="true" />
                      {n.kindOne.partner}
                    </Badge>
                  ) : (
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span className={`size-2.5 rounded-full ${KIND_DOT[r.kind]}`} aria-hidden="true" />
                      {n.kindOne[r.kind]}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {fill(t.common.kmAway, { km: formatNumber(Math.round(r.km * 10) / 10, locale) })}
                  {r.address ? ` · ${r.address}` : ""}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {r.phone ? (
                    <a href={telLink(r.phone.split(/[;,]/)[0].trim())} className={buttonVariants({ size: "sm", variant: r.kind === "partner" ? "default" : "outline" })}>
                      <Phone aria-hidden="true" />
                      {t.common.call}
                    </a>
                  ) : null}
                  <a href={directionsLink(r.lat, r.lng)} target="_blank" rel="noopener noreferrer" className={buttonVariants({ size: "sm", variant: "outline" })}>
                    <Navigation aria-hidden="true" />
                    {t.common.directions}
                  </a>
                  {r.link ? (
                    <Link href={r.link} className={buttonVariants({ size: "sm", variant: "ghost" })}>
                      {t.common.viewShop}
                    </Link>
                  ) : r.kind === "shop" ? (
                    <Link href={href(locale, "/partner")} className="self-center text-xs text-primary underline underline-offset-4">
                      {n.invite}
                    </Link>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
          {visible.length > limit ? (
            <Button variant="outline" className="w-full" onClick={() => setLimit((l) => l + 30)}>
              {n.showMore} ({num(visible.length - limit)})
            </Button>
          ) : null}
        </div>
        <div className="order-1 lg:sticky lg:top-20 lg:order-2 lg:self-start">
          <ShopMap points={points} you={center} label={t.finder.mapLabel} className="h-[55vh] lg:h-[calc(100vh-7rem)]" />
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        {n.osmNote}
        {snapshot?.updated ? ` ${fill(n.updated, { date: formatDate(Date.parse(snapshot.updated), locale, false) })}` : ""}
      </p>
    </div>
  );
}
