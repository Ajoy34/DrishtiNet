"use client";

import Link from "next/link";
import { useState } from "react";
import { ExternalLink, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Notice } from "@/components/site/notice";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Appointment, ShopWithMeta } from "@/lib/data/dashboard";
import { formatDate, formatNumber } from "@/lib/format";
import { shopHref, telLink } from "@/lib/links";
import { formatBdMobile } from "@/lib/phone";
import { useAsync } from "@/lib/use-async";
import { DashShell, ownerNav, StatTile } from "../dash-shell";
import { RequireRole } from "../require-role";
import { useMyShop } from "./use-my-shop";
import { OwnerProfileForm } from "./owner-profile-form";
import { OwnerVisits } from "./owner-visits";
import { OwnerOrders } from "./owner-orders";
import { OwnerStore } from "./owner-store";

export type OwnerStrings = Pick<Dictionary, "dash" | "owner" | "common" | "days" | "forms" | "apply" | "finder" | "store"> & {
  signIn: string;
  /** Labels for VisitCard. */
  shopStrings: Dictionary["shop"];
};

type Section = "overview" | "profile" | "visits" | "store" | "orders";

/** Entry for /dashboard/shop[/profile|/visits]: guard → shop picker → section. */
export function OwnerDashboard({ section, locale, t }: { section: Section; locale: Locale; t: OwnerStrings }) {
  return (
    <RequireRole
      allow={["shop_owner", "admin"]}
      locale={locale}
      t={{ dash: t.dash, signIn: t.signIn }}
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-10">
          <Notice variant="info">
            <p>{t.dash.notOwnerYet}</p>
            <Link href={href(locale, "/partner/apply")} className={buttonVariants({ variant: "cta", size: "sm" })}>
              {t.dash.apply}
            </Link>
          </Notice>
        </div>
      }
    >
      {({ user }) => <OwnerArea uid={user.uid} section={section} locale={locale} t={t} />}
    </RequireRole>
  );
}

function OwnerArea({ uid, section, locale, t }: { uid: string; section: Section; locale: Locale; t: OwnerStrings }) {
  const { shops, shop, loading, error, retry, query } = useMyShop(uid);
  return (
    <DashShell title={t.owner.title} locale={locale} nav={ownerNav} labels={t.dash.nav} query={query}>
      {loading ? (
        <p role="status" className="text-muted-foreground">{t.dash.loading}</p>
      ) : error ? (
        <Notice variant="warning">
          <p>{t.common.error}</p>
          <Button size="sm" variant="outline" onClick={retry}>
            {t.common.retry}
          </Button>
        </Notice>
      ) : !shop ? (
        <Notice variant="info">{t.owner.noShop}</Notice>
      ) : (
        <div className="space-y-8">
          <ShopHeader shop={shop} shops={shops} locale={locale} t={t} />
          {section === "overview" ? <Overview shop={shop} locale={locale} t={t} /> : null}
          {section === "profile" ? <OwnerProfileForm key={shop.id} shop={shop} locale={locale} t={t} /> : null}
          {section === "visits" ? <OwnerVisits shopId={shop.id} locale={locale} t={t} /> : null}
          {section === "store" ? <OwnerStore key={shop.id} shopId={shop.id} uid={uid} locale={locale} t={t} /> : null}
          {section === "orders" ? <OwnerOrders shopId={shop.id} uid={uid} locale={locale} t={t} /> : null}
        </div>
      )}
    </DashShell>
  );
}

function ShopHeader({ shop, shops, locale, t }: { shop: ShopWithMeta; shops: ShopWithMeta[]; locale: Locale; t: OwnerStrings }) {
  const status = (["approved", "pending", "suspended"].includes(shop.status) ? shop.status : "pending") as keyof typeof t.owner.statuses;
  return (
    <div className="flex flex-wrap items-center gap-3">
      {shops.length > 1 ? (
        <nav aria-label={t.owner.pickShop} className="flex flex-wrap gap-2">
          {shops.map((s) => (
            <Link key={s.id} href={`?shop=${s.id}`} className={buttonVariants({ size: "sm", variant: s.id === shop.id ? "default" : "outline" })}>
              {s.name[locale]}
            </Link>
          ))}
        </nav>
      ) : (
        <h2 className="text-xl font-semibold">{shop.name[locale]}</h2>
      )}
      <Badge variant={status === "approved" ? "verified" : "warning"}>{t.owner.statuses[status]}</Badge>
      {shop.verified ? <Badge variant="verified">{t.common.verified}</Badge> : null}
      {shop.status === "approved" ? (
        <Link href={shopHref(locale, shop.slug)} className="ml-auto inline-flex items-center gap-1 text-sm font-medium text-primary underline underline-offset-4">
          {t.owner.viewPublic}
          <ExternalLink aria-hidden="true" className="size-4" />
        </Link>
      ) : null}
    </div>
  );
}

function Overview({ shop, locale, t }: { shop: ShopWithMeta; locale: Locale; t: OwnerStrings }) {
  const { data, error, loading, retry } = useAsync(async () => {
    const { fetchVisits, fetchShopAppointments } = await import("@/lib/data/dashboard");
    const visits = await fetchVisits(shop.id);
    return { visits, appointments: await fetchShopAppointments(shop.id, visits) };
  }, [shop.id]);

  return (
    <>
      <section>
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {(["views", "calls", "directions", "appointments"] as const).map((k) => (
            <StatTile key={k} label={t.owner.stats[k]} value={formatNumber(shop.stats[k] ?? 0, locale)} />
          ))}
        </dl>
        <p className="mt-2 text-xs text-muted-foreground">{t.owner.statsNote}</p>
      </section>
      <section>
        <h2 className="mb-3 text-xl font-bold text-primary">{t.dash.nav.appointments}</h2>
        {loading ? (
          <p className="text-muted-foreground">{t.dash.loading}</p>
        ) : error ? (
          <Notice variant="warning">
            <p>{t.common.error}</p>
            <Button size="sm" variant="outline" onClick={retry}>
              {t.common.retry}
            </Button>
          </Notice>
        ) : (
          <AppointmentList appointments={data!.appointments} visits={data!.visits} locale={locale} t={t} />
        )}
      </section>
    </>
  );
}

function AppointmentList({
  appointments,
  visits,
  locale,
  t,
}: {
  appointments: Appointment[];
  visits: { id: string; date: number; doctor: { name: string } }[];
  locale: Locale;
  t: OwnerStrings;
}) {
  const [items, setItems] = useState(appointments);
  const [busy, setBusy] = useState<string | null>(null);
  const a = t.owner.appointments;
  if (!items.length) return <p className="text-muted-foreground">{a.empty}</p>;

  async function setStatus(appt: Appointment, status: Appointment["status"]) {
    setBusy(appt.id);
    try {
      const { setAppointmentStatus } = await import("@/lib/data/dashboard");
      await setAppointmentStatus(appt, status);
      setItems((list) => list.map((x) => (x.id === appt.id ? { ...x, status } : x)));
    } catch (err) {
      console.error(err);
      alert(t.dash.saveFailed);
    } finally {
      setBusy(null);
    }
  }

  return (
    <ul className="space-y-3">
      {items.map((appt) => {
        const visit = visits.find((v) => v.id === appt.visitId);
        return (
          <li key={appt.id} className="flex flex-wrap items-start gap-3 rounded-xl border bg-card p-4">
            <div className="min-w-48 flex-1 space-y-1">
              <p className="font-semibold">
                {appt.userName} <Badge variant={appt.status === "requested" ? "warning" : "default"}>{a.statuses[appt.status]}</Badge>
              </p>
              <p className="text-sm text-muted-foreground">
                {a.forVisit}: {visit ? `${formatDate(visit.date, locale)} · ${visit.doctor.name}` : "—"}
                {appt.createdAt ? ` · ${t.dash.received}: ${formatDate(appt.createdAt, locale, false)}` : ""}
              </p>
              {appt.note ? (
                <p className="text-sm">
                  {a.note}: {appt.note}
                </p>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-2">
              <a href={telLink(appt.phone)} className={buttonVariants({ size: "sm", variant: "outline" })}>
                <Phone aria-hidden="true" />
                {formatBdMobile(appt.phone)}
              </a>
              {appt.status === "requested" ? (
                <>
                  <Button size="sm" disabled={busy === appt.id} onClick={() => setStatus(appt, "accepted")}>
                    {a.accept}
                  </Button>
                  <Button size="sm" variant="ghost" disabled={busy === appt.id} onClick={() => setStatus(appt, "declined")}>
                    {a.decline}
                  </Button>
                </>
              ) : appt.status === "accepted" ? (
                <Button size="sm" variant="secondary" disabled={busy === appt.id} onClick={() => setStatus(appt, "completed")}>
                  {a.complete}
                </Button>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
