import { Suspense } from "react";
import { OwnerDashboard } from "@/components/dashboard/owner/owner-pages";
import { ownerStrings } from "@/components/dashboard/strings";
import { isLocale } from "@/i18n/config";
import { getDictionary, getDictionaryFor, getLocale } from "@/i18n/dictionaries";

export const generateMetadata = async ({ params }: { params: Promise<{ lang: string }> }) => {
  const { lang } = await params;
  const t = await getDictionaryFor(isLocale(lang) ? lang : "bn");
  return { title: t.dash.title, robots: { index: false } };
};

export default async function Page() {
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <Suspense>
      <OwnerDashboard section="overview" locale={locale} t={ownerStrings(t)} />
    </Suspense>
  );
}
