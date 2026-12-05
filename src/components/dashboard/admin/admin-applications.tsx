"use client";

import Link from "next/link";
import { useState } from "react";
import { Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Notice } from "@/components/site/notice";
import { serviceName } from "@/components/site/service-icon";
import type { ServiceKey } from "@/config/catalog";
import type { Application } from "@/lib/data/dashboard";
import { formatDate } from "@/lib/format";
import { href } from "@/i18n/config";
import { telLink } from "@/lib/links";
import { areaLabel } from "@/lib/locations";
import { formatBdMobile } from "@/lib/phone";
import { useAsync } from "@/lib/use-async";
import { fill } from "@/lib/utils";
import { ExportButton, LoadState } from "../bits";
import { loadLabels, type AdminProps } from "./admin-pages";

export function AdminApplications({ locale, t, adminUid }: AdminProps) {
  const a = t.admin.applications;
  const [busy, setBusy] = useState<string | null>(null);
  const [filter, setFilter] = useState<"pending" | "all">("pending");
  const state = useAsync(async () => (await import("@/lib/data/dashboard")).fetchApplications());

  async function decide(app: Application, approve: boolean) {
    if (!confirm(approve ? fill(a.confirmApprove, { name: app.ownerName }) : a.confirmReject)) return;
    setBusy(app.id);
    try {
      const d = await import("@/lib/data/dashboard");
      if (approve) await d.approveApplication(app, adminUid);
      else await d.rejectApplication(app, adminUid);
      state.retry();
    } catch (err) {
      console.error(err);
      alert(t.dash.saveFailed);
    } finally {
      setBusy(null);
    }
  }

  const list = (state.data ?? []).filter((x) => filter === "all" || x.status === "pending");

  return (
    <div className="space-y-6">
      <Notice variant="info">{a.checkFirst}</Notice>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant={filter === "pending" ? "default" : "outline"} onClick={() => setFilter("pending")}>
          {a.statuses.pending}
        </Button>
        <Button size="sm" variant={filter === "all" ? "default" : "outline"} onClick={() => setFilter("all")}>
          {t.admin.shops.all}
        </Button>
        <div className="ml-auto">
          <ExportButton
            rows={state.data ?? []}
            filename="shop-applications"
            label={t.dash.exportCsv}
            columns={[
              { header: "shopName", value: (r) => r.shopName },
              { header: "ownerName", value: (r) => r.ownerName },
              { header: "phone", value: (r) => r.phone },
              { header: "email", value: (r) => r.email },
              { header: "address", value: (r) => r.address },
              { header: "district", value: (r) => r.district },
              { header: "upazila", value: (r) => r.upazila },
              { header: "services", value: (r) => r.services.join(" ") },
              { header: "tradeLicenceNo", value: (r) => r.tradeLicenceNo },
              { header: "status", value: (r) => r.status },
              { header: "createdAt", value: (r) => (r.createdAt ? new Date(r.createdAt).toISOString() : "") },
            ]}
          />
        </div>
      </div>
      <LoadState {...state} labels={loadLabels(t)} />
      {state.data && list.length === 0 ? <p className="text-muted-foreground">{t.dash.empty}</p> : null}
      <ul className="space-y-4">
        {list.map((app) => (
          <li key={app.id} className="space-y-3 rounded-xl border bg-card p-5 shadow-sm">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold">{app.shopName}</h2>
              <Badge variant={app.status === "pending" ? "warning" : app.status === "approved" ? "verified" : "outline"}>{a.statuses[app.status]}</Badge>
              {app.createdAt ? <span className="text-sm text-muted-foreground">{formatDate(app.createdAt, locale, false)}</span> : null}
            </div>
            <dl className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
              <div>
                <dt className="inline text-muted-foreground">{t.admin.inbox.cols.name}: </dt>
                <dd className="inline">{app.ownerName}</dd>
              </div>
              <div>
                <dt className="inline text-muted-foreground">{t.admin.inbox.cols.area}: </dt>
                <dd className="inline">{areaLabel(app.district, app.upazila, locale)} · {app.address}</dd>
              </div>
              {app.email ? (
                <div>
                  <dt className="inline text-muted-foreground">{t.admin.inbox.cols.email}: </dt>
                  <dd className="inline">{app.email}</dd>
                </div>
              ) : null}
              <div>
                <dt className="inline text-muted-foreground">{a.licence}: </dt>
                <dd className="inline">{app.tradeLicenceNo || "—"}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="inline text-muted-foreground">{t.finder.services}: </dt>
                <dd className="inline">{app.services.map((s) => serviceName(s as ServiceKey, locale)).join(", ")}</dd>
              </div>
              {app.doctorArrangement ? (
                <div className="sm:col-span-2">
                  <dt className="inline text-muted-foreground">{a.doctor}: </dt>
                  <dd className="inline">{app.doctorArrangement}</dd>
                </div>
              ) : null}
            </dl>
            <div className="flex flex-wrap gap-2">
              <a href={telLink(app.phone)} className={buttonVariants({ size: "sm", variant: "outline" })}>
                <Phone aria-hidden="true" />
                {formatBdMobile(app.phone)}
              </a>
              {app.status === "pending" ? (
                <>
                  <Button size="sm" disabled={busy === app.id} onClick={() => decide(app, true)}>
                    {a.approve}
                  </Button>
                  <Button size="sm" variant="ghost" disabled={busy === app.id} onClick={() => decide(app, false)}>
                    {a.reject}
                  </Button>
                </>
              ) : app.shopId ? (
                <Link href={href(locale, "/dashboard/admin/shops")} className={buttonVariants({ size: "sm", variant: "ghost" })}>
                  {a.openShop}
                </Link>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
