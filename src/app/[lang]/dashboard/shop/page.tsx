import { Suspense } from "react";
import { OwnerDashboard } from "@/components/dashboard/owner/owner-pages";
import { ownerStrings } from "@/components/dashboard/strings";
import { getDictionary, getLocale } from "@/i18n/dictionaries";

export const metadata = { robots: { index: false } };

export default async function Page() {
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <Suspense>
      <OwnerDashboard section="overview" locale={locale} t={ownerStrings(t)} />
    </Suspense>
  );
}
