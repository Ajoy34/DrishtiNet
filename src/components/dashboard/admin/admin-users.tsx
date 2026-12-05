"use client";

import { useState } from "react";
import { Notice } from "@/components/site/notice";
import { NativeSelect } from "@/components/ui/native-select";
import { roles, type Role } from "@/lib/auth/roles";
import { formatDate } from "@/lib/format";
import { useAsync } from "@/lib/use-async";
import { ExportButton, LoadState } from "../bits";
import { loadLabels, type AdminProps } from "./admin-pages";

export function AdminUsers({ locale, t, adminUid }: AdminProps) {
  const u = t.admin.users;
  const [busy, setBusy] = useState<string | null>(null);
  const state = useAsync(async () => (await import("@/lib/data/dashboard")).fetchUsers());

  async function setRole(uid: string, role: Role) {
    if (role === "admin" && !confirm(u.adminWarning)) return;
    setBusy(uid);
    try {
      await (await import("@/lib/data/dashboard")).setUserRole(uid, role);
      state.retry();
    } catch (err) {
      console.error(err);
      alert(t.dash.saveFailed);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      <Notice variant="info">
        <p>{u.intro}</p>
        <p className="font-medium">{u.adminWarning}</p>
      </Notice>
      <div className="flex justify-end">
        <ExportButton
          rows={state.data ?? []}
          filename="users"
          label={t.dash.exportCsv}
          columns={[
            { header: "uid", value: (r) => r.id },
            { header: "name", value: (r) => r.name },
            { header: "email", value: (r) => r.email },
            { header: "phone", value: (r) => r.phone },
            { header: "role", value: (r) => r.role },
          ]}
        />
      </div>
      <LoadState {...state} labels={loadLabels(t)} />
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-muted text-left">
            <tr>
              <th className="p-3">{t.admin.inbox.cols.name}</th>
              <th className="p-3">{t.admin.inbox.cols.email} / {t.admin.inbox.cols.phone}</th>
              <th className="p-3">{t.dash.received}</th>
              <th className="p-3">{u.role}</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {(state.data ?? []).map((row) => (
              <tr key={row.id}>
                <td className="p-3">
                  {row.name || "—"} {row.id === adminUid ? <span className="text-muted-foreground">({u.you})</span> : null}
                </td>
                <td className="p-3">{row.email || row.phone || "—"}</td>
                <td className="p-3">{row.createdAt ? formatDate(row.createdAt, locale, false) : "—"}</td>
                <td className="p-3">
                  <NativeSelect
                    aria-label={`${u.role}: ${row.name || row.email || row.id}`}
                    className="h-9 w-40"
                    value={row.role}
                    disabled={busy === row.id || row.id === adminUid}
                    onChange={(e) => setRole(row.id, e.target.value as Role)}
                  >
                    {roles.map((r) => (
                      <option key={r} value={r}>
                        {t.dash.roles[r]}
                      </option>
                    ))}
                  </NativeSelect>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
