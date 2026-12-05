"use client";

import { RequireRole, type GuardStrings } from "@/components/dashboard/require-role";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { ShopApplicationForm } from "./shop-application-form";
import type { FormStrings } from "./field";

/** Applicants sign in first, so approval can link the shop dashboard to their account. */
export function ApplyGate({ locale, t, a, guard }: { locale: Locale; t: FormStrings; a: Dictionary["apply"]; guard: GuardStrings }) {
  return (
    <RequireRole allow={["user", "shop_owner", "admin"]} locale={locale} t={guard} signedOutText={a.signInFirst}>
      {({ user }) => <ShopApplicationForm uid={user.uid} locale={locale} t={t} a={a} />}
    </RequireRole>
  );
}
