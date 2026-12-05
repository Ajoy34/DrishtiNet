import { CampsView } from "@/components/camps/camps-view";
import { EnquiryForm } from "@/components/forms/enquiry-form";
import { PageBody, PageHeader, SectionTitle } from "@/components/site/page-header";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { metadataFor } from "@/lib/metadata";

export const generateMetadata = metadataFor("/eye-camps", (t) => [t.camps.title, t.camps.intro]);

export default async function EyeCampsPage() {
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <>
      <PageHeader title={t.camps.title} intro={t.camps.intro} />
      <PageBody>
        <CampsView locale={locale} t={{ camps: t.camps, common: t.common, forms: t.forms }} />
        <section id="host" className="rounded-2xl border bg-card p-6 shadow-sm md:p-8">
          <SectionTitle>{t.camps.hostTitle}</SectionTitle>
          <p className="mb-6 text-muted-foreground">{t.camps.hostBody}</p>
          <EnquiryForm topic="camp_host" t={t.forms} sentText={t.camps.hostSent} fields={["org", "area"]} />
        </section>
      </PageBody>
    </>
  );
}
