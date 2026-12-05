"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { cn } from "@/lib/utils";

type NavKey = keyof Dictionary["dash"]["nav"];

export const ownerNav: { key: NavKey; path: string }[] = [
  { key: "overview", path: "/dashboard/shop" },
  { key: "profile", path: "/dashboard/shop/profile" },
  { key: "visits", path: "/dashboard/shop/visits" },
  { key: "store", path: "/dashboard/shop/store" },
  { key: "orders", path: "/dashboard/shop/orders" },
];

export const adminNav: { key: NavKey; path: string }[] = [
  { key: "overview", path: "/dashboard/admin" },
  { key: "applications", path: "/dashboard/admin/applications" },
  { key: "shops", path: "/dashboard/admin/shops" },
  { key: "camps", path: "/dashboard/admin/camps" },
  { key: "martOrders", path: "/dashboard/admin/mart-orders" },
  { key: "martItems", path: "/dashboard/admin/mart" },
  { key: "supplyOrders", path: "/dashboard/admin/orders" },
  { key: "products", path: "/dashboard/admin/products" },
  { key: "inbox", path: "/dashboard/admin/inbox" },
  { key: "users", path: "/dashboard/admin/users" },
  { key: "tiers", path: "/dashboard/admin/tiers" },
];

/** Title + tab bar for a dashboard section. `query` keeps e.g. ?shop=… across tabs. */
export function DashShell({
  title,
  locale,
  nav,
  labels,
  query = "",
  children,
}: {
  title: string;
  locale: Locale;
  nav: { key: NavKey; path: string }[];
  labels: Dictionary["dash"]["nav"];
  query?: string;
  children: ReactNode;
}) {
  const pathname = usePathname().replace(/\/$/, "");
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-4 text-2xl font-bold text-primary md:text-3xl">{title}</h1>
      <nav aria-label={title} className="-mx-4 mb-8 overflow-x-auto border-b px-4">
        <ul className="flex min-w-max gap-1">
          {nav.map((item) => {
            const target = href(locale, item.path);
            const active = pathname === target;
            return (
              <li key={item.key}>
                <Link
                  href={`${target}/${query}`}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center border-b-2 px-3 text-sm font-medium",
                    active ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {labels[item.key]}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      {children}
    </div>
  );
}

/** Number tile for dashboard overviews. */
export function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-card p-4 shadow-sm">
      <p className="text-3xl font-bold text-primary">{value}</p>
      <p className="mt-1 text-sm text-muted-foreground">{label}</p>
    </div>
  );
}
