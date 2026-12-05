"use client";

import { ExternalLink } from "lucide-react";
import { Notice } from "@/components/site/notice";
import { formatNumber } from "@/lib/format";
import { useAsync } from "@/lib/use-async";
import { StatTile } from "../dash-shell";
import { LoadState } from "../bits";
import { loadLabels, type AdminProps } from "./admin-pages";

export function AdminOverview({ locale, t }: AdminProps) {
  const o = t.admin.overview;
  const state = useAsync(async () => {
    const d = await import("@/lib/data/dashboard");
    const store = await import("@/lib/data/store");
    const [apps, shops, camps, enquiries, funding, orders] = await Promise.all([
      d.fetchApplications(),
      d.fetchAllShops(),
      d.fetchAllCamps(),
      d.fetchEnquiries(),
      d.fetchFundingEnquiries(),
      store.fetchAllOrders(),
    ]);
    const today = new Date().setHours(0, 0, 0, 0);
    return {
      pendingApps: apps.filter((a) => a.status === "pending").length,
      liveShops: shops.filter((s) => s.status === "approved" && !s.isDemo).length,
      upcomingCamps: camps.filter((c) => c.status === "upcoming" && c.date >= today).length,
      messages: enquiries.length + funding.length,
      waitingOrders: orders.filter((o) => o.status === "requested").length,
    };
  });
  return (
    <div className="space-y-8">
      <LoadState {...state} labels={loadLabels(t)} />
      {state.data ? (
        <dl className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {(Object.keys(o) as (keyof typeof o)[]).map((k) => (
            <StatTile key={k} label={o[k]} value={formatNumber(state.data![k], locale)} />
          ))}
          <StatTile label={t.adminStore.waitingOrders} value={formatNumber(state.data.waitingOrders, locale)} />
        </dl>
      ) : null}
      <Notice variant="info">
        <p>{t.admin.contentNote}</p>
        <a
          href="https://github.com/Ajoy34/DrishtiNet/tree/main/src/content"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-primary underline underline-offset-4"
        >
          {t.admin.editOnGithub}
          <ExternalLink aria-hidden="true" className="size-4" />
        </a>
      </Notice>
    </div>
  );
}
