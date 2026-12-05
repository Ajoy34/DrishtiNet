"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Row } from "@/lib/data/dashboard";
import { formatDate } from "@/lib/format";
import { useAsync } from "@/lib/use-async";
import type { CsvColumn } from "@/lib/csv";
import { ExportButton, LoadState } from "../bits";
import { loadLabels, type AdminProps } from "./admin-pages";

type Tab = "appointments" | "registrations" | "funding" | "enquiries";
const s = (v: unknown) => (v == null ? "" : String(v));

export function AdminInbox({ locale, t }: AdminProps) {
  const i = t.admin.inbox;
  const [tab, setTab] = useState<Tab>("enquiries");
  // Shop and camp names, so the tables show names instead of document IDs.
  const names = useAsync(async () => {
    const d = await import("@/lib/data/dashboard");
    const [shops, camps] = await Promise.all([d.fetchAllShops(), d.fetchAllCamps()]);
    return {
      shops: Object.fromEntries(shops.map((x) => [x.id, x.name[locale]])) as Record<string, string>,
      camps: Object.fromEntries(camps.map((x) => [x.id, x.title[locale]])) as Record<string, string>,
    };
  }, [locale]);
  const state = useAsync(async () => {
    const d = await import("@/lib/data/dashboard");
    const loaders = { appointments: d.fetchAllAppointments, registrations: d.fetchAllRegistrations, funding: d.fetchFundingEnquiries, enquiries: d.fetchEnquiries };
    return loaders[tab]();
  }, [tab]);

  const when: CsvColumn<Row> = { header: "createdAt", value: (r) => (r.createdAt ? new Date(r.createdAt).toISOString() : "") };
  const columns: Record<Tab, { label: string; csv: CsvColumn<Row> }[]> = {
    enquiries: [
      { label: i.cols.topic, csv: { header: "topic", value: (r) => s(r.topic) } },
      { label: i.cols.name, csv: { header: "name", value: (r) => s(r.name) } },
      { label: i.cols.phone, csv: { header: "phone", value: (r) => s(r.phone) } },
      { label: i.cols.email, csv: { header: "email", value: (r) => s(r.email) } },
      { label: i.cols.org, csv: { header: "org", value: (r) => s(r.org) } },
      { label: i.cols.area, csv: { header: "area", value: (r) => s(r.area) } },
      { label: i.cols.message, csv: { header: "message", value: (r) => s(r.message) } },
    ],
    funding: [
      { label: i.cols.name, csv: { header: "name", value: (r) => s(r.name) } },
      { label: i.cols.org, csv: { header: "org", value: (r) => s(r.org) } },
      { label: i.cols.email, csv: { header: "email", value: (r) => s(r.email) } },
      { label: i.cols.phone, csv: { header: "phone", value: (r) => s(r.phone) } },
      { label: i.cols.amount, csv: { header: "amountRange", value: (r) => s(r.amountRange) } },
      { label: i.cols.message, csv: { header: "message", value: (r) => s(r.message) } },
    ],
    registrations: [
      { label: i.cols.camp, csv: { header: "campId", value: (r) => r.path.split("/")[1] } },
      { label: i.cols.name, csv: { header: "name", value: (r) => s(r.name) } },
      { label: i.cols.phone, csv: { header: "phone", value: (r) => s(r.phone) } },
      { label: i.cols.age, csv: { header: "ageGroup", value: (r) => s(r.ageGroup) } },
      { label: i.cols.area, csv: { header: "area", value: (r) => s(r.area) } },
    ],
    appointments: [
      { label: i.cols.shop, csv: { header: "shopId", value: (r) => r.path.split("/")[1] } },
      { label: i.cols.name, csv: { header: "userName", value: (r) => s(r.userName) } },
      { label: i.cols.phone, csv: { header: "phone", value: (r) => s(r.phone) } },
      { label: t.dash.status, csv: { header: "status", value: (r) => s(r.status) } },
      { label: i.cols.note, csv: { header: "note", value: (r) => s(r.note) } },
    ],
  };
  const cols = columns[tab];
  const display = (r: Row, c: (typeof cols)[number]) => {
    const v = String(c.csv.value(r) ?? "");
    switch (c.csv.header) {
      case "topic":
        return i.topics[v as keyof typeof i.topics] ?? v;
      case "shopId":
        return names.data?.shops[v] ?? v;
      case "campId":
        return names.data?.camps[v] ?? v;
      case "status":
        return t.owner.appointments.statuses[v as keyof typeof t.owner.appointments.statuses] ?? v;
      case "ageGroup":
        return t.camps.ages[v as keyof typeof t.camps.ages] ?? v;
      default:
        return v;
    }
  };

  return (
    <div className="space-y-6">
      <div role="tablist" className="flex flex-wrap gap-2">
        {(Object.keys(i.tabs) as Tab[]).map((k) => (
          <Button key={k} role="tab" aria-selected={tab === k} size="sm" variant={tab === k ? "default" : "outline"} onClick={() => setTab(k)}>
            {i.tabs[k]}
          </Button>
        ))}
        <div className="ml-auto">
          <ExportButton rows={state.data ?? []} filename={tab} label={t.dash.exportCsv} columns={[...cols.map((c) => c.csv), when]} />
        </div>
      </div>
      <LoadState {...state} labels={loadLabels(t)} />
      {state.data && state.data.length === 0 ? <p className="text-muted-foreground">{t.dash.empty}</p> : null}
      {state.data?.length ? (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="bg-muted text-left">
              <tr>
                <th className="p-3">{t.dash.received}</th>
                {cols.map((c) => (
                  <th key={c.csv.header} className="p-3">
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {state.data.map((r) => (
                <tr key={r.path} className="align-top">
                  <td className="p-3 whitespace-nowrap">{r.createdAt ? formatDate(r.createdAt, locale, false) : "—"}</td>
                  {cols.map((c) => (
                    <td key={c.csv.header} className={`p-3 ${c.csv.header === "message" || c.csv.header === "note" ? "max-w-sm whitespace-pre-line" : ""}`}>
                      {display(r, c) || "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
