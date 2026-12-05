import { PageBody, PageHeader } from "@/components/site/page-header";
import { VisitsList } from "@/components/visits/visits-list";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { getApprovedShopsAtBuild } from "@/lib/data/build-time";
import { metadataFor } from "@/lib/metadata";

export const generateMetadata = metadataFor("/doctor-visits", (t) => [t.visits.title, t.visits.intro]);

export default async function DoctorVisitsPage() {
  const [locale, t, built] = await Promise.all([getLocale(), getDictionary(), getApprovedShopsAtBuild()]);
  return (
    <>
      <PageHeader title={t.visits.title} intro={t.visits.intro} />
      <PageBody>
        <VisitsList locale={locale} t={{ visits: t.visits, shop: t.shop, common: t.common }} builtSlugs={built.map((s) => s.slug)} />
      </PageBody>
    </>
  );
}
