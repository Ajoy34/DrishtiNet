"use client";

import type { Locale } from "@/i18n/config";
import type { adminStrings } from "../strings";
import { adminNav, DashShell } from "../dash-shell";
import { RequireRole } from "../require-role";
import { AdminApplications } from "./admin-applications";
import { AdminCamps } from "./admin-camps";
import { AdminInbox } from "./admin-inbox";
import { AdminMartItems, AdminMartOrders } from "./admin-mart";
import { AdminOrders } from "./admin-orders";
import { AdminOverview } from "./admin-overview";
import { AdminProducts } from "./admin-products";
import { AdminShops } from "./admin-shops";
import { AdminTiers } from "./admin-tiers";
import { AdminUsers } from "./admin-users";

export type AdminStrings = ReturnType<typeof adminStrings>;
export type AdminSection = "overview" | "applications" | "shops" | "camps" | "inbox" | "users" | "tiers" | "orders" | "products" | "martItems" | "martOrders";
export type AdminProps = { locale: Locale; t: AdminStrings; adminUid: string };

export function AdminDashboard({ section, locale, t }: { section: AdminSection; locale: Locale; t: AdminStrings }) {
  return (
    <RequireRole allow={["admin"]} locale={locale} t={{ dash: t.dash, signIn: t.signIn }}>
      {({ user }) => {
        const props = { locale, t, adminUid: user.uid };
        return (
          <DashShell title={t.admin.title} locale={locale} nav={adminNav} labels={t.dash.nav}>
            {section === "overview" ? <AdminOverview {...props} /> : null}
            {section === "applications" ? <AdminApplications {...props} /> : null}
            {section === "shops" ? <AdminShops {...props} /> : null}
            {section === "camps" ? <AdminCamps {...props} /> : null}
            {section === "inbox" ? <AdminInbox {...props} /> : null}
            {section === "users" ? <AdminUsers {...props} /> : null}
            {section === "tiers" ? <AdminTiers {...props} /> : null}
            {section === "orders" ? <AdminOrders {...props} /> : null}
            {section === "products" ? <AdminProducts {...props} /> : null}
            {section === "martItems" ? <AdminMartItems {...props} /> : null}
            {section === "martOrders" ? <AdminMartOrders {...props} /> : null}
          </DashShell>
        );
      }}
    </RequireRole>
  );
}

export const loadLabels = (t: AdminStrings) => ({ loading: t.dash.loading, error: t.common.error, retry: t.common.retry });
