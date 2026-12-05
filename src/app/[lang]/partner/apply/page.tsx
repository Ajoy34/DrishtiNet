import { ShopApplicationForm } from "@/components/forms/shop-application-form";
import { PageBody, PageHeader } from "@/components/site/page-header";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { metadataFor } from "@/lib/metadata";

export const generateMetadata = metadataFor("/partner/apply", (t) => [t.apply.title, t.apply.intro]);

export default async function PartnerApplyPage() {
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);
  return (
    <>
      <PageHeader title={t.apply.title} intro={t.apply.intro} />
      <PageBody className="max-w-3xl">
        <div className="rounded-2xl border bg-card p-6 shadow-sm md:p-8">
          <ShopApplicationForm locale={locale} t={t.forms} a={t.apply} />
        </div>
      </PageBody>
    </>
  );
}
