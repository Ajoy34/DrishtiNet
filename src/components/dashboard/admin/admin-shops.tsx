"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import type { ShopWithMeta } from "@/lib/data/dashboard";
import { formatNumber } from "@/lib/format";
import { shopHref } from "@/lib/links";
import { areaLabel } from "@/lib/locations";
import { useAsync } from "@/lib/use-async";
import { ExportButton, LoadState } from "../bits";
import { loadLabels, type AdminProps } from "./admin-pages";

const statuses = ["approved", "pending", "suspended"] as const;

export function AdminShops({ locale, t }: AdminProps) {
  const s = t.admin.shops;
  const [filter, setFilter] = useState<(typeof statuses)[number] | "all">("all");
  const [busy, setBusy] = useState<string | null>(null);
  const state = useAsync(async () => (await import("@/lib/data/dashboard")).fetchAllShops());

  async function change(shop: ShopWithMeta, fields: { status?: string; verified?: boolean }) {
    setBusy(shop.id);
    try {
      await (await import("@/lib/data/dashboard")).setShopAdminFields(shop.id, fields);
      state.retry();
    } catch (err) {
      console.error(err);
      alert(t.dash.saveFailed);
    } finally {
      setBusy(null);
    }
  }

  const list = (state.data ?? [])
    .filter((x) => filter === "all" || x.status === filter)
    .sort((a, b) => a.name[locale].localeCompare(b.name[locale]));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-foreground">{s.filter}:</span>
        {(["all", ...statuses] as const).map((f) => (
          <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)}>
            {f === "all" ? s.all : t.owner.statuses[f]}
          </Button>
        ))}
        <div className="ml-auto">
          <ExportButton
            rows={state.data ?? []}
            filename="shops"
            label={t.dash.exportCsv}
            columns={[
              { header: "id", value: (r) => r.id },
              { header: "nameEn", value: (r) => r.name.en },
              { header: "nameBn", value: (r) => r.name.bn },
              { header: "status", value: (r) => r.status },
              { header: "verified", value: (r) => String(r.verified) },
              { header: "district", value: (r) => r.district },
              { header: "phone", value: (r) => r.phone },
              { header: "views", value: (r) => r.stats.views ?? 0 },
              { header: "calls", value: (r) => r.stats.calls ?? 0 },
              { header: "directions", value: (r) => r.stats.directions ?? 0 },
              { header: "appointments", value: (r) => r.stats.appointments ?? 0 },
              { header: "demo", value: (r) => String(r.isDemo) },
            ]}
          />
        </div>
      </div>
      <LoadState {...state} labels={loadLabels(t)} />
      {state.data && list.length === 0 ? <p className="text-muted-foreground">{t.dash.empty}</p> : null}
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-muted text-left">
            <tr>
              <th className="p-3">{t.admin.inbox.cols.shop}</th>
              <th className="p-3">{t.admin.inbox.cols.area}</th>
              <th className="p-3">{t.dash.status}</th>
              <th className="p-3">{t.owner.stats.views}</th>
              <th className="p-3">{t.dash.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {list.map((shop) => (
              <tr key={shop.id} className="align-top">
                <td className="p-3">
                  <p className="font-medium">{shop.name[locale]}</p>
                  <div className="mt-1 flex gap-1">
                    {shop.isDemo ? <Badge variant="demo">{t.common.demo}</Badge> : null}
                    {shop.verified ? <Badge variant="verified">{t.common.verified}</Badge> : null}
                  </div>
                </td>
                <td className="p-3">{areaLabel(shop.district, shop.upazila, locale)}</td>
                <td className="p-3">{t.owner.statuses[(statuses as readonly string[]).includes(shop.status) ? (shop.status as (typeof statuses)[number]) : "pending"]}</td>
                <td className="p-3">{formatNumber(shop.stats.views ?? 0, locale)}</td>
                <td className="p-3">
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" disabled={busy === shop.id} onClick={() => change(shop, { verified: !shop.verified })}>
                      {shop.verified ? s.unverify : s.verify}
                    </Button>
                    {shop.status === "approved" ? (
                      <Button size="sm" variant="ghost" disabled={busy === shop.id} onClick={() => change(shop, { status: "suspended" })}>
                        {s.suspend}
                      </Button>
                    ) : (
                      <Button size="sm" disabled={busy === shop.id} onClick={() => change(shop, { status: "approved" })}>
                        {s.makeLive}
                      </Button>
                    )}
                    {shop.status === "approved" ? (
                      <Link href={shopHref(locale, shop.slug)} className={buttonVariants({ size: "sm", variant: "link" })}>
                        {t.dash.view}
                      </Link>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
