import { LegalPage } from "@/components/site/legal-page";
import { getDictionary, getLocale } from "@/i18n/dictionaries";
import { metadataFor } from "@/lib/metadata";

export const generateMetadata = metadataFor("/medical-disclaimer", (t) => [t.legal.disclaimer.title, t.legal.disclaimer.intro]);

export default async function Page() {
  const [locale, t] = await Promise.all([getLocale(), getDictionary()]);
  return <LegalPage locale={locale} doc={t.legal.disclaimer} labels={t.legal} />;
}
