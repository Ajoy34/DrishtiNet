"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Notice } from "@/components/site/notice";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { Role } from "@/lib/auth/roles";
import { useAuth, type AuthUser } from "@/lib/auth/use-auth";

export type GuardStrings = { dash: Dictionary["dash"]; signIn: string };

/**
 * Client-side gate for dashboard pages. It only decides what to show: the real protection
 * is firestore.rules, which refuse any read or write the role is not allowed.
 */
export function RequireRole({
  allow,
  locale,
  t,
  children,
  fallback,
  signedOutText,
}: {
  allow: Role[];
  locale: Locale;
  t: GuardStrings;
  children: (ctx: { user: AuthUser; role: Role }) => ReactNode;
  /** Shown to signed-in users without the role (default: "no access"). */
  fallback?: ReactNode;
  /** Text above the sign-in button (default: "Please sign in to open your dashboard."). */
  signedOutText?: string;
}) {
  const auth = useAuth();
  const pathname = usePathname();

  if (auth.status === "loading") return <p role="status" className="py-10 text-muted-foreground">{t.dash.loading}</p>;
  if (auth.status === "signedOut")
    return (
      <Notice variant="info" className="my-6">
        <p>{signedOutText ?? t.dash.signInNeeded}</p>
        <Link href={`${href(locale, "/sign-in")}/?next=${encodeURIComponent(pathname)}`} className={buttonVariants({ size: "sm" })}>
          {t.signIn}
        </Link>
      </Notice>
    );
  if (!allow.includes(auth.role)) return <>{fallback ?? <Notice variant="warning" className="my-6">{t.dash.noAccess}</Notice>}</>;
  return <>{children({ user: auth.user, role: auth.role })}</>;
}
