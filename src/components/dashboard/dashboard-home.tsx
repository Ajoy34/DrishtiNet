"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Notice } from "@/components/site/notice";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { useAuth } from "@/lib/auth/use-auth";
import { RequireRole } from "./require-role";

/** /dashboard: sends admins and shop owners to their dashboard; others see how to join. */
export function DashboardHome({ locale, t }: { locale: Locale; t: { dash: Dictionary["dash"]; signIn: string } }) {
  const auth = useAuth();
  const router = useRouter();
  const role = auth.status === "signedIn" ? auth.role : null;
  useEffect(() => {
    if (role === "admin") router.replace(href(locale, "/dashboard/admin"));
    else if (role === "shop_owner") router.replace(href(locale, "/dashboard/shop"));
  }, [role, router, locale]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-bold text-primary">{t.dash.title}</h1>
      <RequireRole allow={["user", "shop_owner", "admin"]} locale={locale} t={t}>
        {({ role: r }) =>
          r === "user" ? (
            <Notice variant="info">
              <p>{t.dash.notOwnerYet}</p>
              <Link href={href(locale, "/partner/apply")} className={buttonVariants({ variant: "cta", size: "sm" })}>
                {t.dash.apply}
              </Link>
            </Notice>
          ) : (
            <p className="text-muted-foreground">{t.dash.loading}</p>
          )
        }
      </RequireRole>
    </div>
  );
}
